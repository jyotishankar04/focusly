"use client"

import React, { useState } from 'react'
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
    const notANumber = Number.isNaN(Number.parseInt(value, 10))

    const vars = {
        init: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
    }

    return (
        <span
            className="relative inline-flex items-center justify-center leading-none"
            style={{
                height: notANumber ? "auto" : "1em",
                overflowY: notANumber ? "visible" : "hidden",
                overflowX: "clip",
            }}
        >
            {notANumber && (
                <motion.span
                    initial="init"
                    animate="animate"
                    exit="exit"
                    variants={vars}
                    key={value}
                    layout="size"
                    className="inline-block leading-none"
                >
                    {value}
                </motion.span>
            )}
            {!notANumber && <RenderStrip value={value} />}
        </span>
    )
}

const zeroToNine = Array.from({ length: 10 }, (_, k) => k)

function RenderStrip({ value }: { value: string }) {
    const [{ current: trackedValue, prev: prevValue }, setHistory] = useState({
        current: value,
        prev: value,
    })

    if (trackedValue !== value) {
        setHistory({ current: value, prev: trackedValue })
    }

    // Convert string values to numbers for comparison
    const currentVal = parseInt(value, 10)
    const prevVal = parseInt(prevValue, 10)

    // Offset in em units: 1 digit = 1em
    const diff = prevVal - currentVal
    const dirEm = currentVal > prevVal ? diff * -1 : -diff

    return (
        <AnimatePresence mode='wait'>
            <motion.span
                key={value}
                initial={{ y: `${dirEm}em` }}
                animate={{ y: "0em" }}
                exit={{ y: "0em", transition: { duration: 0.1 } }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className='relative inline-flex h-[1em] flex-col leading-none'
            >
                {/* Numbers smaller than current */}
                <span
                    key={`negative-${value}`}
                    className='flex flex-col items-center absolute bottom-full left-0 leading-none'
                >
                    {zeroToNine.filter(val => val < currentVal).map((val, idx) => (
                        <span key={`${val}_${idx}`} className='inline-flex h-[1em] items-center leading-none'>{val}</span>
                    ))}
                </span>

                {/* Current Number */}
                <span key={`current-${value}`} className='inline-flex h-[1em] items-center leading-none'>{value}</span>

                {/* Numbers larger than current */}
                <span
                    key={`positive-${value}`}
                    className='flex flex-col items-center absolute top-full left-0 leading-none'
                >
                    {zeroToNine.filter(val => val > currentVal).map((val, idx) => (
                        <span key={`${val}_${idx}`} className='inline-flex h-[1em] items-center leading-none'>{val}</span>
                    ))}
                </span>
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
