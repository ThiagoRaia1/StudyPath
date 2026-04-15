
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import pb from '@/lib/pocketbaseClient.js';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import RoadmapForm from '@/components/RoadmapForm.jsx';
import Header from '@/components/Header.jsx';

const CreateRoadmapPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [initialSteps, setInitialSteps] = useState([]);
  const [newStepTitle, setNewStepTitle] = useState('');

  const handleAddStep = () => {
    if (!newStepTitle.trim()) return;
    
    setInitialSteps([...initialSteps, { title: newStepTitle, order: initialSteps.length }]);
    setNewStepTitle('');
  };

  const handleRemoveStep = (index) => {
    setInitialSteps(initialSteps.filter((_, i) => i !== index));
  };

  const handleSubmit = async (formData) => {
    try {
      const roadmap = await pb.collection('roadmaps').create({
        ...formData,
        userId: currentUser.id
      }, { $autoCancel: false });

      if (initialSteps.length > 0) {
        await Promise.all(
          initialSteps.map((step, index) =>
            pb.collection('etapas').create({
              title: step.title,
              roadmapId: roadmap.id,
              order: index,
              completed: false
            }, { $autoCancel: false })
          )
        );
      }

      toast.success('Roadmap created successfully');
      navigate(`/roadmap/${roadmap.id}`);
    } catch (error) {
      toast.error('Failed to create roadmap');
      console.error('Error creating roadmap:', error);
    }
  };

  return (
    <>
      <Helmet>
        <title>Create Roadmap - StudyPath</title>
        <meta name="description" content="Create a new learning roadmap" />
      </Helmet>
      <Header />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-8">Create new roadmap</h1>
          
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Roadmap details</CardTitle>
              </CardHeader>
              <CardContent>
                <RoadmapForm
                  onSubmit={handleSubmit}
                  onCancel={() => navigate('/dashboard')}
                  submitLabel="Create Roadmap"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Initial steps (optional)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Label htmlFor="stepTitle" className="sr-only">Step title</Label>
                      <Input
                        id="stepTitle"
                        value={newStepTitle}
                        onChange={(e) => setNewStepTitle(e.target.value)}
                        placeholder="Enter step title"
                        onKeyPress={(e) => e.key === 'Enter' && handleAddStep()}
                        className="text-foreground"
                      />
                    </div>
                    <Button
                      type="button"
                      onClick={handleAddStep}
                      className="transition-all duration-200 active:scale-[0.98]"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add
                    </Button>
                  </div>

                  {initialSteps.length > 0 && (
                    <div className="space-y-2">
                      {initialSteps.map((step, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-muted rounded-lg"
                        >
                          <span className="text-sm">
                            {index + 1}. {step.title}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveStep(index)}
                            className="transition-all duration-200"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreateRoadmapPage;
