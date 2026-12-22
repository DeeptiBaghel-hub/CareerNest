import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const lenis = new Lenis({ lerp: 0.09, allowNestedScroll: true })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(time => lenis.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)

    // Job cards fade up as they come into view, including ones loaded later
    const seen = new WeakSet()
    const reveal = new IntersectionObserver(entries => {
        entries.filter(entry => entry.isIntersecting).forEach((entry, i) => {
            reveal.unobserve(entry.target)
            gsap.to(entry.target, { opacity: 1, y: 0, duration: 0.6, delay: i * 0.08, ease: 'power3.out', clearProps: 'all' })
        })
    })
    const watch = () => document.querySelectorAll('.job-card').forEach(card => {
        if (seen.has(card)) return
        seen.add(card)
        gsap.set(card, { opacity: 0, y: 36, transition: 'none' })
        reveal.observe(card)
    })
    new MutationObserver(watch).observe(document.body, { childList: true, subtree: true })
}
