'use client';
import React, { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { TextureLoader } from 'three/src/loaders/TextureLoader';
import styles from './style.module.scss';
import { OrbitControls} from '@react-three/drei';
import { useMotionValue, useSpring, useScroll, useTransform } from 'framer-motion';
import { motion } from 'framer-motion-3d';
import * as THREE from 'three';

export default function index() {

    const container = useRef(null);
    const controlsRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: container,
        offset: ['start start', 'end end']
    })
    const progress = useTransform(scrollYProgress, [0, 1], [0, 5])
    const smoothProgress = useSpring(progress, {damping: 20});

    const initialCam = useMemo(() => ({ position: [6, 6, 6], target: [0, 0, 0] }), []);
    const [desiredView, setDesiredView] = React.useState(initialCam);
    const [zoomSignal, setZoomSignal] = React.useState(null);
    const [isInteracting, setIsInteracting] = React.useState(false);
    const [isShiftDown, setIsShiftDown] = React.useState(false);

    // Hook OrbitControls start/end to pause rig while user is dragging
    useEffect(() => {
        const controls = controlsRef.current;
        if (!controls) return;
        const onStart = () => setIsInteracting(true);
        const onEnd = () => setIsInteracting(false);
        controls.addEventListener('start', onStart);
        controls.addEventListener('end', onEnd);
        return () => {
            controls.removeEventListener('start', onStart);
            controls.removeEventListener('end', onEnd);
        };
    }, []);

    // Shift to enable wheel zoom; otherwise let page scroll
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Shift') setIsShiftDown(true);
        };
        const handleKeyUp = (e) => {
            if (e.key === 'Shift') setIsShiftDown(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    // Apply enableZoom based on Shift state
    useEffect(() => {
        if (controlsRef.current) {
            controlsRef.current.enableZoom = isShiftDown;
        }
    }, [isShiftDown]);

    return (
        <div ref={container} className={styles.main}>
            <div className={styles.cube}>
                <Canvas camera={{ position: [6, 6, 6], fov: 50 }}>
                    <color attach="background" args={["#030303"]} />
                    <OrbitControls ref={controlsRef} enableZoom enablePan={false} enableDamping dampingFactor={0.12} rotateSpeed={0.45}/>
                    <ambientLight intensity={2}/>
                    <directionalLight position={[2, 1, 1]}/>
                    <GridDots extent={10} step={2} size={0.06} color="#00ff66" />
                    <CameraRig controlsRef={controlsRef} desired={desiredView} zoomSignal={zoomSignal} isInteracting={isInteracting} />
                    <Cube progress={smoothProgress}/>
                </Canvas>
                <div className={styles.controls}>
                    <div className={styles.hint}>Hold Shift + Scroll to zoom</div>
                    <button onClick={() => setDesiredView(initialCam)}>Reset</button>
                    <button onClick={() => setDesiredView({ position: [8, 0, 0], target: [0, 0, 0] })}>Face 1</button>
                    <button onClick={() => setDesiredView({ position: [-8, 0, 0], target: [0, 0, 0] })}>Face 2</button>
                    <button onClick={() => setDesiredView({ position: [0, 8, 0], target: [0, 0, 0] })}>Face 3</button>
                    <button onClick={() => setDesiredView({ position: [0, -8, 0], target: [0, 0, 0] })}>Face 4</button>
                    <button onClick={() => setDesiredView({ position: [0, 0, 8], target: [0, 0, 0] })}>Face 5</button>
                    <button onClick={() => setDesiredView({ position: [0, 0, -8], target: [0, 0, 0] })}>Face 6</button>
                    <button onClick={() => setZoomSignal({ id: Date.now(), factor: 0.9 })}>Zoom In</button>
                    <button onClick={() => setZoomSignal({ id: Date.now(), factor: 1.1 })}>Zoom Out</button>
                </div>
            </div>
        </div>
    )
}

function Cube({progress}) {

    const mesh = useRef(null);
   
    // const options = {
    //     damping: 20
    // }
    
    // const mouse = {
    //     x: useSpring(useMotionValue(0), options),
    //     y: useSpring(useMotionValue(0), options)
    // }

    // const manageMouseMove = (e) => {
    //     const { innerWidth, innerHeight } = window;
    //     const { clientX, clientY } = e; 
    //     const x = -0.5 + (clientX / innerWidth)
    //     const y = -0.5 + (clientY / innerHeight)
    //     mouse.x.set(x);
    //     mouse.y.set(y);
    // }

    // useEffect( () => {
    //     window.addEventListener("mousemove", manageMouseMove)

    //     return () => window.removeEventListener("mouse", manageMouseMove);
    // }, [])

    const texture_1 = useLoader(TextureLoader, "/assets/1.jpg")
    const texture_2 = useLoader(TextureLoader, "/assets/2.jpg")
    const texture_3 = useLoader(TextureLoader, "/assets/3.jpg")
    const texture_4 = useLoader(TextureLoader, "/assets/4.jpg")
    const texture_5 = useLoader(TextureLoader, "/assets/5.jpg")
    const texture_6 = useLoader(TextureLoader, "/assets/6.jpg")

    return (
        <motion.mesh ref={mesh} rotation-y={progress} rotation-x={progress}>
            <boxGeometry args={[2.5, 2.5, 2.5]}/>
            <meshStandardMaterial map={texture_1} attach="material-0"/>
            <meshStandardMaterial map={texture_2} attach="material-1"/>
            <meshStandardMaterial map={texture_3} attach="material-2"/>
            <meshStandardMaterial map={texture_4} attach="material-3"/>
            <meshStandardMaterial map={texture_5} attach="material-4"/>
            <meshStandardMaterial map={texture_6} attach="material-5"/>
        </motion.mesh>
    )
}

function GridDots({ extent = 10, step = 2, size = 0.06, color = '#00ff66' }) {
    const positions = useMemo(() => {
        const pts = [];
        for (let x = -extent; x <= extent; x += step) {
            for (let y = -extent; y <= extent; y += step) {
                for (let z = -extent; z <= extent; z += step) {
                    pts.push(x, y, z);
                }
            }
        }
        return new Float32Array(pts);
    }, [extent, step]);

    const circleTexture = useMemo(() => {
        const canvas = document.createElement('canvas');
        const sizePx = 64;
        canvas.width = sizePx;
        canvas.height = sizePx;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.clearRect(0, 0, sizePx, sizePx);
            ctx.beginPath();
            ctx.arc(sizePx / 2, sizePx / 2, sizePx * 0.45, 0, Math.PI * 2);
            ctx.closePath();
            ctx.fillStyle = '#ffffff';
            ctx.fill();
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.needsUpdate = true;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        return tex;
    }, []);

    return (
        <points>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial
                color={color}
                size={size}
                sizeAttenuation
                map={circleTexture}
                alphaTest={0.5}
                transparent
                opacity={0.6}
                depthWrite={false}
            />
        </points>
    );
}

function CameraRig({ controlsRef, desired, zoomSignal, isInteracting }) {
    const { camera } = useThree();
    const desiredPos = new THREE.Vector3(...desired.position);
    const desiredTarget = new THREE.Vector3(...desired.target);
    const tmpVec = React.useMemo(() => new THREE.Vector3(), []);
    const tmpSphCurrent = React.useMemo(() => new THREE.Spherical(), []);
    const tmpSphDesired = React.useMemo(() => new THREE.Spherical(), []);
    const animSpeed = 0.12; // higher = faster rotation towards target
    const targetLerp = 0.15;
    const lastZoomId = React.useRef(null);

    useFrame(() => {
        // If user is interacting, let OrbitControls fully take over
        if (isInteracting) {
            if (controlsRef?.current) controlsRef.current.update();
            return;
        }
        // Current offset from target
        const currentTarget = controlsRef?.current?.target || desiredTarget;
        tmpVec.copy(camera.position).sub(currentTarget);
        tmpSphCurrent.setFromVector3(tmpVec);

        // Desired offset from desired target
        tmpVec.copy(desiredPos).sub(desiredTarget);
        tmpSphDesired.setFromVector3(tmpVec);

        // Apply any pending zoom signal once by scaling radius
        if (zoomSignal && zoomSignal.id !== lastZoomId.current) {
            tmpSphCurrent.radius *= zoomSignal.factor;
            lastZoomId.current = zoomSignal.id;
        }

        // Lerp spherical components (preserve user zoom by keeping current radius)
        tmpSphCurrent.radius += (tmpSphCurrent.radius - tmpSphCurrent.radius) * animSpeed; // no-op radius blend
        tmpSphCurrent.phi += (tmpSphDesired.phi - tmpSphCurrent.phi) * animSpeed;
        tmpSphCurrent.theta += (tmpSphDesired.theta - tmpSphCurrent.theta) * animSpeed;

        // Recompute camera position from spherical around the lerped target
        if (controlsRef?.current) {
            controlsRef.current.target.lerp(desiredTarget, targetLerp);
        }
        const lerpedTarget = controlsRef?.current?.target || desiredTarget;
        tmpVec.setFromSpherical(tmpSphCurrent).add(lerpedTarget);
        camera.position.copy(tmpVec);

        // Update controls so the view orbits smoothly
        if (controlsRef?.current) controlsRef.current.update();
    });
    return null;
}

function ZoomButtons() {
    const three = useThree();
    const controls = React.useContext(React.createContext(null));
    // We will use a ref callback instead: directly access r3f state via hook
    const { camera } = three;
    const scaleRadius = (factor) => {
        const controlsRef = three.controls || null;
        const target = (controlsRef && controlsRef.target) || new THREE.Vector3(0,0,0);
        const offset = new THREE.Vector3().copy(camera.position).sub(target);
        offset.multiplyScalar(factor);
        camera.position.copy(target.clone().add(offset));
    };
    return (
        <>
            <button onClick={() => scaleRadius(0.9)}>Zoom In</button>
            <button onClick={() => scaleRadius(1.1)}>Zoom Out</button>
        </>
    );
}