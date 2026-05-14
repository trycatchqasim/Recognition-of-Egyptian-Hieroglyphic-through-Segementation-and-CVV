import { useState, useEffect, useCallback, useRef } from 'react'

/**
 * Pipeline stage definitions with their display info and durations.
 * Durations are in ms — stages auto-advance on timers, not on API sub-steps.
 */
const STAGES = [
  {
    id: 'segment',
    title: 'Segmenting Stela',
    subtitle: 'Analysing hieroglyphic regions…',
    icon: '𓊪',
    duration: 2000,
  },
  {
    id: 'extract',
    title: 'Extracting Glyphs',
    subtitle: 'Isolating individual symbols…',
    icon: '𓏢',
    duration: 3000,
  },
  {
    id: 'classify',
    title: 'Running CVV Ensemble',
    subtitle: '3 ConvNeXt models voting…',
    icon: '𓂀',
    duration: 3000,
  },
  {
    id: 'decode',
    title: 'Decoding Results',
    subtitle: 'Translating Gardiner codes…',
    icon: '𓇯',
    duration: 2000,
  },
]

/**
 * usePipelineStages — manages the animated pipeline loading sequence.
 *
 * @param {boolean} active       — whether the pipeline is currently running
 * @param {boolean} apiFinished  — signal that the API call has resolved
 * @returns {{ currentStage, stages, progress, done }}
 */
export default function usePipelineStages(active, apiFinished) {
  const [currentStage, setCurrentStage] = useState(0)
  const [stagesComplete, setStagesComplete] = useState(false)
  const [progress, setProgress] = useState(0) // 0–100 overall progress
  const timerRef = useRef(null)
  const progressRef = useRef(null)

  // Reset when pipeline starts
  useEffect(() => {
    if (active) {
      setCurrentStage(0)
      setStagesComplete(false)
      setProgress(0)
    }
  }, [active])

  // Advance stages on timers
  useEffect(() => {
    if (!active || stagesComplete) return

    const stage = STAGES[currentStage]
    if (!stage) return

    // Don't auto-advance past the last stage; it holds until API finishes
    const isLastStage = currentStage === STAGES.length - 1

    if (isLastStage) {
      // The last stage completes only when both timer AND api are done
      timerRef.current = setTimeout(() => {
        if (apiFinished) {
          setStagesComplete(true)
        }
        // If API isn't done yet, we just stay on this stage (the apiFinished
        // effect below will catch it)
      }, stage.duration)
    } else {
      timerRef.current = setTimeout(() => {
        setCurrentStage((prev) => prev + 1)
      }, stage.duration)
    }

    return () => clearTimeout(timerRef.current)
  }, [active, currentStage, stagesComplete, apiFinished])

  // If API finishes while we're holding on stage 4, complete
  useEffect(() => {
    if (!active) return
    const isLastStage = currentStage === STAGES.length - 1
    if (isLastStage && apiFinished) {
      // Give a brief moment on the last stage so it doesn't feel instant
      const holdTimer = setTimeout(() => {
        setStagesComplete(true)
      }, 800)
      return () => clearTimeout(holdTimer)
    }
  }, [active, currentStage, apiFinished])

  // Animate the overall progress bar smoothly
  useEffect(() => {
    if (!active) {
      setProgress(0)
      return
    }

    // Calculate target progress based on stage
    // Each of the 4 stages represents 25% of the bar
    const baseProgress = (currentStage / STAGES.length) * 100
    const stageWeight = 100 / STAGES.length
    const targetProgress = stagesComplete
      ? 100
      : baseProgress + stageWeight * 0.9 // fill 90% of current stage segment

    // Smoothly increment towards target
    progressRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= targetProgress) {
          clearInterval(progressRef.current)
          return targetProgress
        }
        return prev + 0.5
      })
    }, 30)

    return () => clearInterval(progressRef.current)
  }, [active, currentStage, stagesComplete])

  const reset = useCallback(() => {
    setCurrentStage(0)
    setStagesComplete(false)
    setProgress(0)
    clearTimeout(timerRef.current)
    clearInterval(progressRef.current)
  }, [])

  return {
    currentStage,
    stages: STAGES,
    progress,
    done: stagesComplete,
    reset,
  }
}
