import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileUp, Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface UploadZoneProps {
  onUpload: (file: File) => void;
  isUploading: boolean;
}

export function UploadZone({ onUpload, isUploading }: UploadZoneProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      onUpload(file);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'image/webp': []
    },
    maxFiles: 1,
    disabled: isUploading
  });

  return (
    <div className="w-full max-w-xl mx-auto">
      <div
        {...getRootProps()}
        className={`
          relative overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer h-80
          flex flex-col items-center justify-center text-center p-8 group
          ${isDragActive ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-white/10 hover:border-primary/50 hover:bg-white/5'}
          ${isUploading ? 'pointer-events-none opacity-80' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        <AnimatePresence mode="wait">
          {isUploading ? (
            <motion.div
              key="uploading"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center z-10"
            >
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
                <Loader2 className="w-16 h-16 text-primary animate-spin relative z-10" />
              </div>
              <h3 className="text-xl font-bold font-display text-white">Initializing Scan...</h3>
              <p className="text-muted-foreground mt-2">Uploading your photo to the neural cloud</p>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center z-10"
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 border border-white/5 shadow-lg shadow-primary/10">
                <Upload className="w-10 h-10 text-primary group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-2xl font-bold font-display text-white mb-2 group-hover:text-primary transition-colors">
                Drop Full Body Photo
              </h3>
              <p className="text-muted-foreground max-w-xs mb-6">
                Drag & drop or click to upload. 
                <br />
                <span className="text-xs opacity-70">Best results with neutral background & A-pose</span>
              </p>
              
              <button className="px-6 py-2 rounded-full bg-white/10 border border-white/10 text-sm font-medium group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground transition-all duration-300">
                Select File
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Background Grid Effect */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] z-0 pointer-events-none" />
      </div>

      {!isUploading && (
        <div className="mt-8 flex justify-center gap-8 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            High Resolution
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
            AI Processing
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-accent" />
            Export to GLB
          </div>
        </div>
      )}
    </div>
  );
}
