
import React, { useState, useEffect } from 'react';
import { Checkbox } from '@/components/ui/checkbox.jsx';
import { Button } from '@/components/ui/button.jsx';
import { GripVertical, Pencil, Trash2 } from 'lucide-react';
import ObjectiveForm from '@/components/ObjectiveForm.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';
import { cn } from '@/lib/utils.js';

const ObjectiveItem = ({ 
  objective, 
  index, 
  onRefresh, 
  isReordering,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  draggedIndex,
  dragOverIndex
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Optimistic UI state for checkbox
  const [isChecked, setIsChecked] = useState(objective.concluido);

  // Sync local state if parent prop changes
  useEffect(() => {
    setIsChecked(objective.concluido);
  }, [objective.concluido]);

  const handleToggleComplete = async () => {
    const newStatus = !isChecked;
    setIsChecked(newStatus); // Optimistic UI update
    
    try {
      await pb.collection('objetivos').update(objective.id, {
        concluido: newStatus
      }, { $autoCancel: false });
      
      // Still refresh to notify parent and recalculate progress
      onRefresh();
    } catch (error) {
      setIsChecked(!newStatus); // Revert on failure
      console.error('Error toggling objective:', error);
      toast.error('Erro ao atualizar status');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Tem certeza que deseja excluir este objetivo?')) return;
    
    setLoading(true);
    try {
      await pb.collection('objetivos').delete(objective.id, { $autoCancel: false });
      toast.success('Objetivo excluído');
      onRefresh();
    } catch (error) {
      console.error('Error deleting objective:', error);
      toast.error('Erro ao excluir objetivo');
      setLoading(false);
    }
  };

  if (isEditing) {
    return (
      <div className="pl-8 mb-2">
        <ObjectiveForm 
          etapaId={objective.etapaId}
          initialData={objective}
          onSuccess={() => {
            setIsEditing(false);
            onRefresh();
          }}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  const isDragged = draggedIndex === index;
  const isDragOver = dragOverIndex === index && draggedIndex !== index;

  return (
    <div
      draggable={!isEditing && !isReordering}
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
      onDragEnd={onDragEnd}
      className={cn(
        "group flex items-start gap-3 py-2 px-3 rounded-lg transition-all duration-200",
        "hover:bg-muted/50 border border-transparent",
        isChecked ? "opacity-75" : "",
        isDragged && "opacity-50 scale-[0.99] bg-muted",
        isDragOver && "border-primary border-dashed bg-primary/5",
        !isEditing && !isReordering && "cursor-grab active:cursor-grabbing"
      )}
    >
      {!isReordering && (
        <div className="mt-0.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
          <GripVertical className="w-4 h-4" />
        </div>
      )}
      
      <div className="flex-none mt-1">
        <Checkbox 
          checked={isChecked} 
          onCheckedChange={handleToggleComplete}
          disabled={loading || isReordering}
          className="transition-colors data-[state=checked]:bg-success data-[state=checked]:border-success data-[state=checked]:text-success-foreground"
        />
      </div>
      
      <div className="flex-1 min-w-0">
        <h4 className={cn(
          "text-sm font-medium transition-all duration-200",
          isChecked ? "line-through text-muted-foreground" : "text-foreground"
        )}>
          {objective.titulo}
        </h4>
        {objective.descricao && (
          <p className={cn(
            "text-xs mt-1 transition-all duration-200",
            isChecked ? "text-muted-foreground/70" : "text-muted-foreground"
          )}>
            {objective.descricao}
          </p>
        )}
      </div>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={() => setIsEditing(true)}
          disabled={loading || isReordering}
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-destructive"
          onClick={handleDelete}
          disabled={loading || isReordering}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
};

export default ObjectiveItem;
