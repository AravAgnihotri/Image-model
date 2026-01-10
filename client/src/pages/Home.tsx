import { useScans, useCreateScan } from "@/hooks/use-scans";
import { ScanCard } from "@/components/ScanCard";
import { UploadZone } from "@/components/UploadZone";
import { motion } from "framer-motion";
import { Cuboid, Layers } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { data: scans, isLoading } = useScans();
  const { mutateAsync: createScan, isPending: isUploading } = useCreateScan();
  const [_, setLocation] = useLocation();

  const handleUpload = async (file: File) => {
    try {
      const newScan = await createScan(file);
      // Redirect to the new scan page immediately
      setLocation(`/scan/${newScan.id}`);
    } catch (error) {
      // Error handled by hook toast
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Hero Section */}
      <div className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-30 mix-blend-screen animate-pulse" />
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl opacity-30 mix-blend-screen animate-pulse" style={{ animationDelay: "2s" }} />
        </div>

        <div className="container max-w-6xl mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-primary mb-6 backdrop-blur-md">
              <Cuboid className="w-3.5 h-3.5" />
              <span>Next-Gen 3D Body Synthesis</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6 tracking-tight leading-tight">
              Turn Photos into <br/>
              <span className="text-gradient">Digital Humans</span>
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
              Upload a single full-body photo and watch our AI reconstruct a photorealistic 3D mesh in seconds. Ready for games, VR, and fashion.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <UploadZone onUpload={handleUpload} isUploading={isUploading} />
          </motion.div>
        </div>
      </div>

      {/* Gallery Section */}
      <div className="container max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/5 rounded-lg border border-white/5">
              <Layers className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-2xl font-bold font-display text-white">Recent Scans</h2>
          </div>
          <div className="text-sm text-muted-foreground">
            {scans?.length || 0} Projects
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-white/5 animate-pulse border border-white/5" />
            ))}
          </div>
        ) : scans && scans.length > 0 ? (
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {scans.map((scan) => (
              <motion.div key={scan.id} variants={item}>
                <ScanCard scan={scan} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-20 rounded-3xl border border-white/5 bg-white/[0.02]">
            <Cuboid className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <h3 className="text-lg font-medium text-white">No scans yet</h3>
            <p className="text-muted-foreground mt-1">Upload your first photo above to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
