import { Link } from "wouter";
import { motion } from "framer-motion";
import { Clock, CheckCircle2, XCircle, Box, ArrowRight } from "lucide-react";
import type { Scan } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export function ScanCard({ scan }: { scan: Scan }) {
  const statusColors = {
    starting: "text-yellow-500 bg-yellow-500/10 border-yellow-500/20",
    processing: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    succeeded: "text-green-500 bg-green-500/10 border-green-500/20",
    failed: "text-red-500 bg-red-500/10 border-red-500/20",
    canceled: "text-gray-500 bg-gray-500/10 border-gray-500/20",
  };

  const StatusIcon = {
    starting: Clock,
    processing: Box,
    succeeded: CheckCircle2,
    failed: XCircle,
    canceled: XCircle,
  }[scan.status as keyof typeof statusColors] || Clock;

  return (
    <Link href={`/scan/${scan.id}`} className="group block h-full">
      <motion.div
        whileHover={{ y: -4, scale: 1.01 }}
        transition={{ duration: 0.2 }}
        className="glass-card rounded-2xl overflow-hidden h-full flex flex-col hover:border-primary/30 transition-colors"
      >
        <div className="relative aspect-[3/4] bg-muted/20 overflow-hidden">
          {scan.imageUrl ? (
            <img 
              src={scan.imageUrl} 
              alt="Scan source" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <Box className="w-12 h-12 opacity-20" />
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
          
          <div className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5 backdrop-blur-md ${statusColors[scan.status as keyof typeof statusColors]}`}>
            <StatusIcon className="w-3.5 h-3.5" />
            <span className="capitalize">{scan.status}</span>
          </div>
        </div>
        
        <div className="p-5 flex-grow flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold font-display text-white group-hover:text-primary transition-colors">
              Scan #{scan.id}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Created {formatDistanceToNow(new Date(scan.createdAt || Date.now()), { addSuffix: true })}
            </p>
          </div>
          
          <div className="mt-4 flex items-center text-sm font-medium text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
            View 3D Model <ArrowRight className="w-4 h-4 ml-1" />
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
