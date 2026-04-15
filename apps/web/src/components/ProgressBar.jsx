
import React from 'react';
import { cn } from '@/lib/utils.js';

const ProgressBar = ({ percentage = 0, className, showLabel = true }) => {
  const safePercentage = Math.min(Math.max(Number(percentage) || 0, 0), 100);
  
  // Determine color based on percentage
  let progressColor = 'hsl(var(--destructive))'; // 0-33%: red
  if (safePercentage >= 67) {
    progressColor = 'hsl(var(--success))'; // 67-100%: green
  } else if (safePercentage >= 34) {
    progressColor = 'hsl(var(--warning))'; // 34-66%: yellow
  }

  return (
    <div className={cn("w-full space-y-1.5", className)}>
      {showLabel && (
        <div className="flex justify-between text-xs font-medium">
          <span className="text-muted-foreground">Progresso</span>
          <span>{safePercentage}%</span>
        </div>
      )}
      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
        <div 
          className="h-full transition-all duration-500 ease-out rounded-full"
          style={{ 
            width: `${safePercentage}%`,
            backgroundColor: progressColor
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
