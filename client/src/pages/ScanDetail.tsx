import { useScan } from "@/hooks/use-scans";
import { useRoute } from "wouter";
import { ModelViewer, ModelLoader } from "@/components/ModelViewer";
import { Loader2, Download, AlertCircle, ArrowLeft, Share2, Clock, CheckCircle2, Box } from "lucide-react";
import { Link } from "wouter";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";

export default function ScanDetail() {
  const [match, params] = useRoute("/scan/:id");
  const id = params ? parseInt(params.id) : 0;
  const { data: scan, isLoading, error } = useScan(id);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <AlertCircle className="w-16 h-16 text-destructive mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">Scan Not Found</h1>
        <p className="text-muted-foreground mb-6">The requested scan could not be retrieved.</p>
        <Link href="/">
          <Button variant="outline">Return Home</Button>
        </Link>
      </div>
    );
  }

  const isProcessing = scan.status === "starting" || scan.status === "processing";
  const isFailed = scan.status === "failed" || scan.status === "canceled";
  const isSuccess = scan.status === "succeeded";

  return (
    <div className="min-h-screen bg-background flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-white/10 bg-card/50 backdrop-blur-md flex items-center px-6 justify-between z-10">
        <div className="flex items-center gap-4">
          <Link href="/">
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors text-muted-foreground hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <div>
            <h1 className="text-lg font-bold font-display text-white flex items-center gap-2">
              Scan #{scan.id}
              {isProcessing && <Loader2 className="w-3 h-3 animate-spin text-primary" />}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isSuccess && scan.modelUrl && (
            <a href={scan.modelUrl} download>
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Download className="w-4 h-4 mr-2" />
                Download GLB
              </Button>
            </a>
          )}
          <Button size="sm" variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* Left: 3D Viewer Area */}
        <div className="flex-1 relative bg-black/50 order-2 lg:order-1">
          {isSuccess && scan.modelUrl ? (
            <Suspense fallback={<ModelLoader />}>
              <ModelViewer url={scan.modelUrl} />
            </Suspense>
          ) : isProcessing ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
              <div className="w-24 h-24 rounded-full border-4 border-primary/20 border-t-primary animate-spin mb-8" />
              <h2 className="text-3xl font-bold font-display text-white mb-2 animate-pulse">Processing Mesh</h2>
              <p className="text-muted-foreground max-w-md">
                Our neural network is reconstructing the 3D geometry from your image. This typically takes 10-30 seconds.
              </p>
              
              <div className="mt-12 flex gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0s" }} />
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0.2s" }} />
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0.4s" }} />
              </div>
            </div>
          ) : isFailed ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
              <AlertCircle className="w-16 h-16 text-destructive mb-6" />
              <h2 className="text-2xl font-bold text-white mb-2">Generation Failed</h2>
              <p className="text-muted-foreground max-w-md mb-6">
                {scan.error || "The AI model encountered an error while processing this image."}
              </p>
              <Link href="/">
                <Button variant="secondary">Try Another Image</Button>
              </Link>
            </div>
          ) : null}
        </div>

        {/* Right: Sidebar / Info */}
        <div className="w-full lg:w-96 bg-card border-l border-white/5 p-6 overflow-y-auto order-1 lg:order-2 flex flex-col gap-8 z-10 shadow-xl">
          {/* Source Image */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">Source Input</h3>
            <div className="aspect-[3/4] w-full rounded-xl overflow-hidden border border-white/10 bg-black/20 shadow-inner group relative">
              <img 
                src={scan.imageUrl} 
                alt="Original" 
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              />
              <div className="absolute inset-0 shadow-[inset_0_0_40px_rgba(0,0,0,0.5)] pointer-events-none" />
            </div>
          </div>

          {/* Status Timeline */}
          <div>
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Processing Status</h3>
            <div className="space-y-6 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/5">
              
              <div className="relative flex items-start gap-4">
                <div className="relative z-10 w-8 h-8 rounded-full bg-primary/20 border border-primary text-primary flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Upload Complete</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Image received successfully</p>
                </div>
              </div>

              <div className="relative flex items-start gap-4">
                <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-all duration-300
                  ${isProcessing ? 'bg-blue-500/20 border-blue-500 text-blue-500 animate-pulse' : 
                    isSuccess ? 'bg-primary/20 border-primary text-primary' : 
                    isFailed ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-white/5 border-white/10 text-muted-foreground'}
                `}>
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : 
                   isSuccess ? <CheckCircle2 className="w-4 h-4" /> :
                   isFailed ? <AlertCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                </div>
                <div>
                  <h4 className={`text-sm font-bold ${isProcessing ? 'text-blue-400' : isSuccess ? 'text-white' : isFailed ? 'text-red-400' : 'text-muted-foreground'}`}>
                    AI Mesh Generation
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isProcessing ? "Analyzing pose and geometry..." : 
                     isSuccess ? "Model generated successfully" : 
                     isFailed ? "Failed to generate mesh" : "Waiting to start..."}
                  </p>
                </div>
              </div>

              <div className="relative flex items-start gap-4">
                <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-all duration-300
                  ${isSuccess ? 'bg-primary/20 border-primary text-primary' : 'bg-white/5 border-white/10 text-muted-foreground'}
                `}>
                  <Box className="w-4 h-4" />
                </div>
                <div>
                  <h4 className={`text-sm font-bold ${isSuccess ? 'text-white' : 'text-muted-foreground'}`}>Ready</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Final asset preparation</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
