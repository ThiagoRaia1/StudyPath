
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import pb from '@/lib/pocketbaseClient.js';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Textarea } from '@/components/ui/textarea.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Checkbox } from '@/components/ui/checkbox.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Plus, Pencil, Trash2, ArrowLeft, CheckCircle2, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import Header from '@/components/Header.jsx';
import ObjectiveList from '@/components/ObjectiveList.jsx';
import ProgressBar from '@/components/ProgressBar.jsx';

const RoadmapDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddStep, setShowAddStep] = useState(false);
  const [newStep, setNewStep] = useState({ title: '', description: '' });
  const [editingStep, setEditingStep] = useState(null);
  
  // Track progress of individual steps
  const [etapasProgress, setEtapasProgress] = useState({});
  const [globalRefreshTrigger, setGlobalRefreshTrigger] = useState(0);

  // Drag and drop state
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [isReordering, setIsReordering] = useState(false);

  const fetchRoadmapData = useCallback(async () => {
    try {
      const roadmapData = await pb.collection('roadmaps').getOne(id, { $autoCancel: false });
      const stepsData = await pb.collection('etapas').getList(1, 100, {
        filter: `roadmapId = "${id}"`,
        sort: 'order',
        $autoCancel: false
      });
      
      setRoadmap(roadmapData);
      setSteps(stepsData.items);
    } catch (error) {
      toast.error('Failed to load roadmap');
      console.error('Error fetching roadmap:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchRoadmapData();
  }, [fetchRoadmapData]);

  const handleProgressUpdate = useCallback((etapaId, progress) => {
    setEtapasProgress(prev => {
      if (prev[etapaId] === progress) return prev;
      return { ...prev, [etapaId]: progress };
    });
  }, []);

  const calculateOverallProgress = () => {
    if (steps.length === 0) return 0;
    
    let totalProgress = 0;
    
    steps.forEach(step => {
      const stepObjProgress = etapasProgress[step.id];
      if (stepObjProgress !== undefined) {
        totalProgress += stepObjProgress;
      } else if (step.completed) {
        totalProgress += 100;
      }
    });
    
    return Math.round(totalProgress / steps.length);
  };

  const handleToggleComplete = async (step) => {
    const newStatus = !step.completed;
    
    // Optimistic UI update
    setSteps(prevSteps => 
      prevSteps.map(s => s.id === step.id ? { ...s, completed: newStatus } : s)
    );

    try {
      await pb.collection('etapas').update(step.id, {
        completed: newStatus
      }, { $autoCancel: false });
      
      // Auto-complete nested objectives
      const objectives = await pb.collection('objetivos').getFullList({
        filter: `etapaId="${step.id}"`,
        $autoCancel: false
      });
      
      if (objectives.length > 0) {
        await Promise.all(
          objectives.map(obj => 
            pb.collection('objetivos').update(obj.id, { concluido: newStatus }, { $autoCancel: false })
          )
        );
        // Trigger refresh for all objective lists to show updated state
        setGlobalRefreshTrigger(prev => prev + 1);
      }
      
      toast.success(newStatus ? 'Etapa e objetivos marcados como concluídos' : 'Etapa reaberta');
    } catch (error) {
      // Revert optimistic update on failure
      setSteps(prevSteps => 
        prevSteps.map(s => s.id === step.id ? { ...s, completed: !newStatus } : s)
      );
      toast.error('Erro ao atualizar etapa');
      console.error('Error updating step:', error);
    }
  };

  const handleAddStep = async () => {
    if (!newStep.title.trim()) {
      toast.error('Step title is required');
      return;
    }

    try {
      const existingSteps = await pb.collection('etapas').getList(1, 1000, {
        filter: `roadmapId="${id}"`,
        $autoCancel: false
      });
      
      const nextOrder = Number(existingSteps.items.length) + 1;

      if (isNaN(nextOrder)) throw new Error("Failed to calculate a valid step order");

      const created = await pb.collection('etapas').create({
        title: newStep.title,
        description: newStep.description,
        roadmapId: id,
        order: nextOrder,
        completed: false
      }, { $autoCancel: false });
      
      setSteps([...steps, created]);
      setNewStep({ title: '', description: '' });
      setShowAddStep(false);
      toast.success('Step added');
    } catch (error) {
      toast.error(error.message || 'Failed to add step');
      console.error('Error adding step:', error);
    }
  };

  const handleUpdateStep = async () => {
    if (!editingStep.title.trim()) {
      toast.error('Step title is required');
      return;
    }

    try {
      const updated = await pb.collection('etapas').update(editingStep.id, {
        title: editingStep.title,
        description: editingStep.description
      }, { $autoCancel: false });
      
      setSteps(steps.map(s => s.id === editingStep.id ? updated : s));
      setEditingStep(null);
      toast.success('Step updated');
    } catch (error) {
      toast.error('Failed to update step');
    }
  };

  const handleDeleteStep = async (stepId) => {
    if (!window.confirm('Are you sure you want to delete this step? All its objectives will be lost.')) return;

    try {
      await pb.collection('etapas').delete(stepId, { $autoCancel: false });
      setSteps(steps.filter(s => s.id !== stepId));
      
      // Clean up progress state
      setEtapasProgress(prev => {
        const next = { ...prev };
        delete next[stepId];
        return next;
      });
      
      toast.success('Step deleted');
    } catch (error) {
      toast.error('Failed to delete step');
    }
  };

  const handleDeleteRoadmap = async () => {
    if (!window.confirm('Are you sure you want to delete this roadmap? This will also delete all steps.')) return;

    try {
      await pb.collection('roadmaps').delete(id, { $autoCancel: false });
      toast.success('Roadmap deleted');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to delete roadmap');
    }
  };

  // Drag and Drop Handlers for Etapas
  const onDragStart = (e, index) => {
    // Only drag by the handle or empty space, to avoid interfering with nested list dragging
    if (e.target.closest('.objective-list-container')) {
       e.preventDefault();
       return;
    }
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => {}, 0);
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
    
    const newSteps = [...steps];
    const draggedItem = newSteps[draggedIndex];
    newSteps.splice(draggedIndex, 1);
    newSteps.splice(targetIndex, 0, draggedItem);

    setSteps(newSteps);
    setDraggedIndex(null);
    setDragOverIndex(null);

    try {
      await Promise.all(
        newSteps.map((step, idx) => {
          const newOrder = idx + 1;
          if (step.order !== newOrder) {
            step.order = newOrder;
            return pb.collection('etapas').update(step.id, { order: newOrder }, { $autoCancel: false });
          }
          return Promise.resolve();
        })
      );
      toast.success('Etapas reordenadas com sucesso');
    } catch (error) {
      toast.error('Erro ao reordenar etapas');
      fetchRoadmapData();
    } finally {
      setIsReordering(false);
    }
  };

  if (loading) {
    return (
      <>
        <Helmet><title>Loading... - StudyPath</title></Helmet>
        <Header />
        <div className="container max-w-4xl mx-auto px-4 py-12">
          <Skeleton className="h-10 w-48 mb-8" />
          <Skeleton className="h-32 w-full mb-8" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
          </div>
        </div>
      </>
    );
  }

  const overallProgress = calculateOverallProgress();

  return (
    <>
      <Helmet>
        <title>{`${roadmap.title} - StudyPath`}</title>
      </Helmet>
      <Header />
      <div className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Button variant="ghost" asChild className="mb-6 transition-all duration-200">
          <Link to="/dashboard">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        </Button>

        <Card className="mb-8 shadow-md">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div className="flex-1">
                <CardTitle className="text-2xl md:text-3xl mb-2">{roadmap.title}</CardTitle>
                {roadmap.description && (
                  <p className="text-muted-foreground">{roadmap.description}</p>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" asChild>
                  <Link to={`/roadmap/${id}/editar`}>
                    <Pencil className="w-4 h-4 mr-2" /> Edit
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDeleteRoadmap}
                  className="hover:bg-destructive hover:text-destructive-foreground"
                >
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ProgressBar percentage={overallProgress} className="mb-2" />
            <p className="text-sm text-muted-foreground mt-2">
              {steps.length} etapas no total
            </p>
          </CardContent>
        </Card>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">Etapas</h2>
          <Button
            onClick={() => setShowAddStep(!showAddStep)}
            disabled={isReordering}
          >
            <Plus className="w-4 h-4 mr-2" /> Add Etapa
          </Button>
        </div>

        {showAddStep && (
          <Card className="mb-6 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg">Add nova etapa</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newStepTitle">Título *</Label>
                  <Input
                    id="newStepTitle"
                    value={newStep.title}
                    onChange={(e) => setNewStep({ ...newStep, title: e.target.value })}
                    placeholder="Ex: Fundamentos de React"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newStepDescription">Descrição (opcional)</Label>
                  <Textarea
                    id="newStepDescription"
                    value={newStep.description}
                    onChange={(e) => setNewStep({ ...newStep, description: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" onClick={() => setShowAddStep(false)}>Cancelar</Button>
                  <Button onClick={handleAddStep}>Salvar Etapa</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-6 relative">
          {isReordering && (
            <div className="absolute inset-0 bg-background/50 z-20 flex items-center justify-center rounded-xl backdrop-blur-[1px]">
              <div className="flex items-center gap-2 font-medium text-primary bg-background px-4 py-2 rounded-full shadow-lg">
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                Salvando ordem...
              </div>
            </div>
          )}
          
          {steps.length === 0 && !showAddStep && (
            <div className="text-center py-12 border-2 border-dashed rounded-xl border-muted">
              <CheckCircle2 className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <h3 className="text-lg font-medium mb-1">Nenhuma etapa ainda</h3>
              <p className="text-muted-foreground text-sm">Adicione sua primeira etapa para começar</p>
            </div>
          )}

          {steps.map((step, index) => (
            <Card 
              key={step.id} 
              draggable={!editingStep && !isReordering}
              onDragStart={(e) => onDragStart(e, index)}
              onDragOver={(e) => onDragOver(e, index)}
              onDrop={(e) => onDrop(e, index)}
              onDragEnd={onDragEnd}
              className={`
                transition-all duration-300 ease-in-out relative
                ${step.completed ? 'bg-success/5 border-success/20' : ''}
                ${draggedIndex === index ? 'opacity-40 scale-[0.98] shadow-none' : 'shadow-sm'}
                ${dragOverIndex === index && draggedIndex !== index ? 'border-primary ring-2 ring-primary/20 scale-[1.01]' : ''}
              `}
            >
              {editingStep?.id === step.id ? (
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor={`editTitle-${step.id}`}>Título *</Label>
                      <Input
                        id={`editTitle-${step.id}`}
                        value={editingStep.title}
                        onChange={(e) => setEditingStep({ ...editingStep, title: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`editDescription-${step.id}`}>Descrição</Label>
                      <Textarea
                        id={`editDescription-${step.id}`}
                        value={editingStep.description || ''}
                        onChange={(e) => setEditingStep({ ...editingStep, description: e.target.value })}
                        rows={2}
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button variant="ghost" onClick={() => setEditingStep(null)}>Cancelar</Button>
                      <Button onClick={handleUpdateStep}>Salvar</Button>
                    </div>
                  </div>
                </CardContent>
              ) : (
                <CardContent className="p-0">
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      {!editingStep && !isReordering && (
                        <div className="mt-1 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-grab touch-none">
                          <GripVertical className="w-5 h-5" />
                        </div>
                      )}
                      
                      <div className="mt-1">
                        <Checkbox
                          checked={step.completed}
                          onCheckedChange={() => handleToggleComplete(step)}
                          className="transition-colors data-[state=checked]:bg-success data-[state=checked]:border-success data-[state=checked]:text-success-foreground"
                        />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-4">
                          <h3 className={`text-lg font-semibold truncate transition-colors duration-200 ${step.completed ? 'text-muted-foreground line-through' : ''}`}>
                            <span className="text-muted-foreground/60 mr-2 text-sm font-normal">
                              {(index + 1).toString().padStart(2, '0')}
                            </span>
                            {step.title}
                          </h3>
                          <div className="flex gap-1 shrink-0">
                            <Button variant="ghost" size="icon" onClick={() => setEditingStep(step)} className="h-8 w-8 text-muted-foreground">
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteStep(step.id)} className="h-8 w-8 text-muted-foreground hover:text-destructive">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        
                        {step.description && (
                          <p className={`text-sm mt-1 mb-2 transition-colors duration-200 ${step.completed ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                            {step.description}
                          </p>
                        )}

                        {/* Objective List Container - Stop propagation of drag events to parent Card */}
                        <div 
                          className="objective-list-container mt-4"
                          onDragStart={(e) => e.stopPropagation()}
                          draggable={false}
                        >
                          <ObjectiveList 
                            etapaId={step.id} 
                            onProgressChange={handleProgressUpdate}
                            refreshTrigger={globalRefreshTrigger}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </>
  );
};

export default RoadmapDetailPage;
