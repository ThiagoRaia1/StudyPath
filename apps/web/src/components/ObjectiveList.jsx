
import React, { useState, useEffect, useCallback } from 'react';
import pb from '@/lib/pocketbaseClient.js';
import { Button } from '@/components/ui/button.jsx';
import { Plus } from 'lucide-react';
import ObjectiveItem from '@/components/ObjectiveItem.jsx';
import ObjectiveForm from '@/components/ObjectiveForm.jsx';
import ProgressBar from '@/components/ProgressBar.jsx';
import { toast } from 'sonner';

const ObjectiveList = ({ etapaId, onProgressChange, refreshTrigger }) => {
  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // Drag state
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [isReordering, setIsReordering] = useState(false);

  const fetchObjectives = useCallback(async () => {
    try {
      const records = await pb.collection('objetivos').getList(1, 100, {
        filter: `etapaId="${etapaId}"`,
        sort: 'ordem',
        $autoCancel: false
      });
      setObjectives(records.items);
      
      // Calculate progress
      const total = records.items.length;
      const completed = records.items.filter(o => o.concluido).length;
      const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
      
      if (onProgressChange) {
        onProgressChange(etapaId, percentage);
      }
    } catch (error) {
      console.error('Error fetching objectives:', error);
    } finally {
      setLoading(false);
    }
  }, [etapaId, onProgressChange]);

  // Refetch when parent signals a refresh (e.g., parent marked step as complete)
  useEffect(() => {
    fetchObjectives();
  }, [fetchObjectives, refreshTrigger]);

  const handleRefresh = () => {
    fetchObjectives();
  };

  // Drag and Drop Handlers
  const onDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => {}, 0); // Allow UI update
  };

  const onDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const onDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const onDrop = async (e, targetIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) {
      onDragEnd();
      return;
    }

    setIsReordering(true);
    
    // Local optimistic reorder
    const newObjectives = [...objectives];
    const draggedItem = newObjectives[draggedIndex];
    newObjectives.splice(draggedIndex, 1);
    newObjectives.splice(targetIndex, 0, draggedItem);

    setObjectives(newObjectives);
    setDraggedIndex(null);
    setDragOverIndex(null);

    try {
      await Promise.all(
        newObjectives.map((obj, idx) => {
          const newOrder = idx + 1;
          if (obj.ordem !== newOrder) {
            obj.ordem = newOrder;
            return pb.collection('objetivos').update(obj.id, { ordem: newOrder }, { $autoCancel: false });
          }
          return Promise.resolve();
        })
      );
      toast.success('Objetivos reordenados');
    } catch (error) {
      console.error('Error reordering objectives:', error);
      toast.error('Erro ao reordenar');
      fetchObjectives(); // revert
    } finally {
      setIsReordering(false);
    }
  };

  if (loading) {
    return <div className="py-2 text-sm text-muted-foreground animate-pulse">Carregando objetivos...</div>;
  }

  const nextOrder = objectives.length + 1;
  const progress = objectives.length === 0 ? 0 : Math.round((objectives.filter(o => o.concluido).length / objectives.length) * 100);

  return (
    <div className="mt-4 pl-8 border-l-2 border-muted space-y-4">
      {objectives.length > 0 && (
        <div className="pr-4">
          <ProgressBar percentage={progress} showLabel={false} className="mb-3" />
        </div>
      )}
      
      <div className="space-y-1 relative">
        {isReordering && (
          <div className="absolute inset-0 bg-background/50 z-10 rounded" />
        )}
        
        {objectives.map((objective, index) => (
          <ObjectiveItem 
            key={objective.id}
            objective={objective}
            index={index}
            onRefresh={handleRefresh}
            isReordering={isReordering}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onDragEnd={onDragEnd}
            draggedIndex={draggedIndex}
            dragOverIndex={dragOverIndex}
          />
        ))}
      </div>

      {showForm ? (
        <div className="mt-2">
          <ObjectiveForm 
            etapaId={etapaId}
            nextOrder={nextOrder}
            onSuccess={() => {
              setShowForm(false);
              handleRefresh();
            }}
            onCancel={() => setShowForm(false)}
          />
        </div>
      ) : (
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-xs text-muted-foreground hover:text-primary transition-colors"
          onClick={() => setShowForm(true)}
          disabled={isReordering}
        >
          <Plus className="w-3.5 h-3.5 mr-1" />
          Adicionar Objetivo
        </Button>
      )}
    </div>
  );
};

export default ObjectiveList;
