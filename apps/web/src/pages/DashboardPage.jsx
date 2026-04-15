
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import pb from '@/lib/pocketbaseClient.js';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Progress } from '@/components/ui/progress.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { Plus, Eye, Pencil, Trash2, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import Header from '@/components/Header.jsx';

const DashboardPage = () => {
  const { currentUser } = useAuth();
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoadmaps();
  }, [currentUser]);

  const fetchRoadmaps = async () => {
    try {
      const records = await pb.collection('roadmaps').getList(1, 50, {
        filter: `userId = "${currentUser.id}"`,
        sort: '-created',
        $autoCancel: false
      });
      
      const roadmapsWithProgress = await Promise.all(
        records.items.map(async (roadmap) => {
          const steps = await pb.collection('etapas').getList(1, 100, {
            filter: `roadmapId = "${roadmap.id}"`,
            $autoCancel: false
          });
          
          const totalSteps = steps.items.length;
          const completedSteps = steps.items.filter(step => step.completed).length;
          const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
          
          return { ...roadmap, progress, totalSteps, completedSteps };
        })
      );
      
      setRoadmaps(roadmapsWithProgress);
    } catch (error) {
      toast.error('Failed to load roadmaps');
      console.error('Error fetching roadmaps:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this roadmap? This will also delete all associated steps.')) {
      return;
    }

    try {
      await pb.collection('roadmaps').delete(id, { $autoCancel: false });
      setRoadmaps(roadmaps.filter(r => r.id !== id));
      toast.success('Roadmap deleted');
    } catch (error) {
      toast.error('Failed to delete roadmap');
      console.error('Error deleting roadmap:', error);
    }
  };

  if (loading) {
    return (
      <>
        <Helmet>
          <title>Dashboard - StudyPath</title>
          <meta name="description" content="Manage your learning roadmaps" />
        </Helmet>
        <Header />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex justify-between items-center mb-8">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-10 w-40" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full mb-4" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Dashboard - StudyPath</title>
        <meta name="description" content="Manage your learning roadmaps" />
      </Helmet>
      <Header />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Your roadmaps</h1>
            <p className="text-muted-foreground">Manage and track your learning paths</p>
          </div>
          <Button asChild className="transition-all duration-200 active:scale-[0.98]">
            <Link to="/roadmap/novo">
              <Plus className="w-4 h-4 mr-2" />
              Create Roadmap
            </Link>
          </Button>
        </div>

        {roadmaps.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No roadmaps yet</h3>
              <p className="text-muted-foreground mb-6">
                Create your first learning roadmap to get started
              </p>
              <Button asChild className="transition-all duration-200 active:scale-[0.98]">
                <Link to="/roadmap/novo">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Roadmap
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roadmaps.map((roadmap) => (
              <Card key={roadmap.id} className="flex flex-col h-full transition-all duration-200 hover:shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl line-clamp-2">{roadmap.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {roadmap.description || 'No description'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{roadmap.progress}%</span>
                    </div>
                    <Progress value={roadmap.progress} className="h-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {roadmap.completedSteps} of {roadmap.totalSteps} steps completed
                    </p>
                  </div>
                  
                  <p className="text-xs text-muted-foreground mb-4">
                    Created {format(new Date(roadmap.created), 'MMM d, yyyy')}
                  </p>
                  
                  <div className="flex gap-2 mt-auto">
                    <Button variant="outline" size="sm" asChild className="flex-1 transition-all duration-200">
                      <Link to={`/roadmap/${roadmap.id}`}>
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild className="transition-all duration-200">
                      <Link to={`/roadmap/${roadmap.id}/editar`}>
                        <Pencil className="w-4 h-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(roadmap.id)}
                      className="transition-all duration-200 hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default DashboardPage;
