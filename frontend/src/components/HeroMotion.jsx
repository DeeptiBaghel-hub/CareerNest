import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import 'vanta/dist/vanta.net.min'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const HeroMotion = ({ children }) => {
    const root = useRef(null)
    const bg = useRef(null)

    useEffect(() => {
        const mm = gsap.matchMedia()
        mm.add('(prefers-reduced-motion: no-preference)', () => {
            let effect
            const start = () => {
                effect?.destroy()
                const dark = document.documentElement.classList.contains('dark')
                try {
                    effect = window.VANTA.NET({ el: bg.current, THREE, mouseControls: true, touchControls: true, gyroControls: false,
                        color: 0x14a08f, backgroundColor: dark ? 0x0b1220 : 0xf8f9fb, points: 8, maxDistance: 20, spacing: 19 })
                } catch (error) { console.warn('Background animation unavailable', error) }
            }
            start()
            const theme = new MutationObserver(start)
            theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

            gsap.from(root.current.querySelectorAll('h1, h1 ~ p, form'), { y: 32, autoAlpha: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' })
            let next = root.current.nextElementSibling
            while (next) {
                gsap.from(next, { y: 48, autoAlpha: 0, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: next, start: 'top 90%', once: true } })
                next = next.nextElementSibling
            }
            return () => { theme.disconnect(); effect?.destroy() }
        })
        return () => mm.revert()
    }, [])

    return (
        <div ref={root} className="relative isolate [&_h1]:[text-wrap:balance]">
            <div ref={bg} aria-hidden="true" className="absolute inset-0 -z-10" />
            {children}
        </div>
    )
}

export default HeroMotion
