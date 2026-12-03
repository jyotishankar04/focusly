"use client"

import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, type Variants } from "framer-motion"
import { cn } from "@/lib/utils"

function AnimatedNumber({
    value,
    className,
}: {
    value: number | string
    className?: string
}) {
    const chars = value.toString().split("")

    return (
        <span className={cn("inline-flex items-center", className)}>
            <span className="relative inline-flex items-center">
                {chars.map((digit, index) => (
                    <SingleNumberHolder
                        key={`${chars.length}-${index}`}
                        value={digit}
                    />
                ))}
            </span>
        </span>
    )
}

function SingleNumberHolder({ value }: { value: string }) {
    const [height, setHeight] = useState<string | null>(null)
    const containerRef = useRef<HTMLSpanElement>(null)
    const notANumber = Number.isNaN(Number.parseInt(value, 10))

    useEffect(() => {
        const element = containerRef.current
        if (!element) return

        const target = element.firstElementChild ?? element
        const updateHeight = () => {
            const rectHeight = target.getBoundingClientRect().height
            if (rectHeight > 0) {
                setHeight(`${rectHeight}px`)
                return
            }
            const computed = getComputedStyle(target).height
            if (computed && computed !== "auto") {
                setHeight(computed)
            }
        }

        updateHeight()

        if (typeof ResizeObserver === "undefined") return
        const observer = new ResizeObserver(updateHeight)
        observer.observe(target)
        return () => observer.disconnect()
    }, [])

    const vars = {
        init: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
    }

    return (
        <span
            className="relative inline-flex items-center justify-center"
            style={{
                height: notANumber ? "auto" : height || "auto",
                overflowY: notANumber ? "visible" : "hidden",
                overflowX: "clip",
            }}
            ref={notANumber ? undefined : containerRef}
        >
            {notANumber && (
                <motion.span
                    initial="init"
                    animate="animate"
                    exit="exit"
                    variants={vars}
                    key={value}
                    layout="size"
                    className="inline-block"
                >
                    {value}
                </motion.span>
            )}
            {!notANumber && <RenderStrip value={value} eleHeight={height} />}
        </span>
    )
}

const zeroToNine = Array.from({ length: 10 }, (_, k) => k)

function RenderStrip({ eleHeight, value }: { eleHeight: string | null, value: string }) {
    const heightInNumber = Number.parseFloat(eleHeight?.replace("px", "") || "48")
    const negative = heightInNumber * -1
    const pos = heightInNumber
    const [{ current: trackedValue, prev: prevValue }, setHistory] = useState({
        current: value,
        prev: value,
    })

    if (trackedValue !== value) {
        setHistory({ current: value, prev: trackedValue })
    }

    // Convert string values to numbers for comparison
    const currentVal = parseInt(value)
    const prevVal = parseInt(prevValue)

    // Calculate direction based on value change
    const diff = prevVal - currentVal
    const dir = currentVal > prevVal ? pos * diff * -1 : negative * diff

    return (
        <AnimatePresence mode='wait'>
            <motion.span
                key={value}
                initial={{ y: dir }}
                animate={{ y: 0 }}
                exit={{ y: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className='relative inline-flex flex-col'
            >
                {/* Numbers smaller than current */}
                <motion.span
                    layout
                    key={`negative-${value}`}
                    className={cn('flex flex-col items-center absolute bottom-full left-0')}
                >
                    {zeroToNine.filter(val => val < currentVal).map((val, idx) => (
                        <span key={`${val}_${idx}`}>{val}</span>
                    ))}
                </motion.span>

                {/* Current Number */}
                <span key={`current-${value}`}>{value}</span>

                {/* Numbers larger than current */}
                <motion.span
                    layout
                    key={`positive-${value}`}
                    className={cn('flex flex-col items-center absolute top-full left-0')}
                >
                    {zeroToNine.filter(val => val > currentVal).map((val, idx) => (
                        <span key={`${val}_${idx}`}>{val}</span>
                    ))}
                </motion.span>
            </motion.span>
        </AnimatePresence>
    )
}

// Score-style animated number with color feedback
function AnimatedScore({ value, duration = 0.2, className }: { value: number, duration?: number, className?: string }) {
    const [{ current: trackedValue, prev: prevValue }, setHistory] = useState({
        current: value,
        prev: value,
    })

    if (trackedValue !== value) {
        setHistory({ current: value, prev: trackedValue })
    }

    const colors = {
        negative: "#37ff1a",
        positive: "#ff1a4b",
        neutral: "#fff"
    }

    const transforVal = 80
    const forwards: Variants = {
        init: { y: transforVal * -1, opacity: 0, scale: 0.5, color: colors.negative },
        animate: {
            y: 0,
            opacity: 1,
            scale: [1.7, 1],
            color: [colors.negative, colors.negative, colors.neutral],
            transition: { duration: 0.4, times: [0, 0.7, 1], color: { times: [0, 0.75, 0.9] } },
        },
        exit: {
            y: transforVal,
            opacity: 0,
            scale: 0.5,
            color: colors.positive
        },
    }

    const backwards: Variants = {
        init: { y: transforVal, opacity: 0, scale: 0.5, color: colors.positive },
        animate: {
            y: 0,
            opacity: 1,
            scale: [1.7, 1],
            color: [colors.positive, colors.positive, colors.neutral],
            transition: { duration: 0.4, times: [0, 0.7, 1], color: { times: [0, 0.75, 0.9] } },
        },
        exit: {
            y: transforVal * -1,
            opacity: 0,
            scale: 0.5,
            color: colors.negative
        }
    }

    const variants = value >= prevValue ? forwards : backwards

    return (
        <div className={cn("relative flex justify-center items-center py-1 px-2 w-full rounded-md", className)}>
            <motion.div layout="size" className='w-fit flex justify-center items-center'>
                {value.toString().split("").map((number, index) => (
                    <ScoreContainer
                        duration={duration}
                        variants={variants}
                        number={number}
                        key={index}
                    />
                ))}
            </motion.div>
        </div>
    )
}

function ScoreContainer({ number, variants, duration = 0.7 }: {
    number: string,
    variants: Variants,
    duration?: number,
}) {
    const cached = React.useMemo(() => (
        <div className='relative'>
            <AnimatePresence mode='popLayout'>
                <motion.div
                    animate="animate"
                    className='flex justify-center items-center'
                    initial="init"
                    exit="exit"
                    variants={variants}
                    key={number.toString()}
                    layout="size"
                    transition={{ duration, ease: "backInOut" }}
                >
                    {number}
                </motion.div>
            </AnimatePresence>
        </div>
    ), [number, variants, duration])

    return <React.Fragment>{cached}</React.Fragment>
}

export { AnimatedNumber, AnimatedScore }
