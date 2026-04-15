
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import pb from '@/lib/pocketbaseClient.js';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import RoadmapForm from '@/components/RoadmapForm.jsx';
import Header from '@/components/Header.jsx';

const EditRoadmapPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoadmap();
  }, [id]);

  const fetchRoadmap = async () => {
    try {
      const data = await pb.collection('roadmaps').getOne(id, { $autoCancel: false });
      setRoadmap(data);
    } catch (error) {
      toast.error('Failed to load roadmap');
      console.error('Error fetching roadmap:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      await pb.collection('roadmaps').update(id, formData, { $autoCancel: false });
      toast.success('Roadmap updated successfully');
      navigate(`/roadmap/${id}`);
    } catch (error) {
      toast.error('Failed to update roadmap');
      console.error('Error updating roadmap:', error);
    }
  };

  if (loading) {
    return (
      <>
        <Helmet>
          <title>Loading... - StudyPath</title>
        </Helmet>
        <Header />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Skeleton className="h-10 w-48 mb-8" />
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-48" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-10 w-32" />
              </div>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{`Edit ${roadmap.title} - StudyPath`}</title>
        <meta name="description" content="Edit your learning roadmap" />
      </Helmet>
      <Header />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Button variant="ghost" asChild className="mb-6 transition-all duration-200">
          <Link to={`/roadmap/${id}`}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Roadmap
          </Link>
        </Button>

        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-8">Edit roadmap</h1>
          
          <Card>
            <CardHeader>
              <CardTitle>Roadmap details</CardTitle>
            </CardHeader>
            <CardContent>
              <RoadmapForm
                initialData={roadmap}
                onSubmit={handleSubmit}
                onCancel={() => navigate(`/roadmap/${id}`)}
                submitLabel="Save Changes"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default EditRoadmapPage;
