import { Canvas } from "@react-three/fiber";
import { useGLTF, Stage, OrbitControls, Center, Environment } from "@react-three/drei";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

export function ModelViewer({ url }: { url: string }) {
  return (
    <div className="w-full h-full relative rounded-xl overflow-hidden bg-black/20 border border-white/5 shadow-inner">
      <Canvas shadows dpr={[1, 2]} camera={{ fov: 50, position: [0, 0, 4] }}>
        <Suspense fallback={null}>
          <Stage environment="city" intensity={0.6} contactShadow={false}>
            <Center>
              <Model url={url} />
            </Center>
          </Stage>
        </Suspense>
        <OrbitControls autoRotate autoRotateSpeed={4} />
        <Environment preset="city" />
      </Canvas>
      
      <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs text-white/70 border border-white/10">
        Left Click to Rotate • Scroll to Zoom
      </div>
    </div>
  );
}

export function ModelLoader() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-muted/20 rounded-xl border border-dashed border-muted-foreground/30 animate-pulse">
      <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
      <p className="text-muted-foreground font-medium">Loading 3D Engine...</p>
    </div>
  );
}
