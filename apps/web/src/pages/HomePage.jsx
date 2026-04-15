
import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Target, TrendingUp, CheckCircle2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/Header.jsx';

const HomePage = () => {
  const features = [
    {
      icon: Target,
      title: 'Create custom roadmaps',
      description: 'Design personalized learning paths tailored to your goals and pace'
    },
    {
      icon: TrendingUp,
      title: 'Track your progress',
      description: 'Monitor completion rates and stay motivated with visual progress indicators'
    },
    {
      icon: CheckCircle2,
      title: 'Manage your steps',
      description: 'Break down complex topics into manageable steps and check them off as you learn'
    }
  ];

  return (
    <>
      <Helmet>
        <title>StudyPath - Your personalized learning roadmap platform</title>
        <meta name="description" content="Create, manage, and track your learning roadmaps. Build custom study paths and achieve your educational goals." />
      </Helmet>
      <Header />
      
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1686061592689-312bbfb5c055"
            alt="Student studying with books and laptop"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/60"></div>
        </div>
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-2xl">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6"
              style={{ letterSpacing: '-0.02em' }}
            >
              Map your learning journey
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8 max-w-prose"
            >
              Create personalized study roadmaps, track your progress, and achieve your learning goals with a clear path forward.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-wrap gap-4"
            >
              <Button size="lg" asChild className="transition-all duration-200 active:scale-[0.98]">
                <Link to="/auth">
                  Get Started <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="transition-all duration-200">
                <Link to="/auth">Login</Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-semibold mb-4">
              Everything you need to succeed
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Build structured learning paths and stay on track with powerful tools designed for learners
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full transition-all duration-200 hover:shadow-lg">
                  <CardHeader>
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="md:col-span-2"
            >
              <Card className="bg-primary text-primary-foreground transition-all duration-200 hover:shadow-lg">
                <CardHeader>
                  <CardTitle className="text-2xl">Ready to start learning?</CardTitle>
                  <CardDescription className="text-primary-foreground/80 text-base">
                    Join StudyPath today and take control of your educational journey
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button size="lg" variant="secondary" asChild className="transition-all duration-200 active:scale-[0.98]">
                    <Link to="/auth">
                      Create Your First Roadmap <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
