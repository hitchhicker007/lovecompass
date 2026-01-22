import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Compass, Heart, MapPin, ArrowRight, Loader2, Home, Sparkles, TrendingUp, Users, Eye, EyeOff } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import api from '@/lib/api';
import { JourneyRevealData, Choice, MatrixBucket } from '@/types';

export default function JourneyReveal() {
  const { journeyId } = useParams<{ journeyId: string }>();
  const navigate = useNavigate();
  const [selectedBucket, setSelectedBucket] = useState<{
    title: string;
    items: MatrixBucket['topCards'];
  } | null>(null);

  // Fetch reveal data
  const { data: reveal, isLoading, error } = useQuery<JourneyRevealData>({
    queryKey: ['journey-reveal', journeyId],
    queryFn: async () => {
      const response = await api.get(`/journeys/${journeyId}/reveal`);
      return response.data;
    },
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <Loader2 className="w-12 h-12 text-rose-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading results...</p>
        </motion.div>
      </div>
    );
  }

  if (error || !reveal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center max-w-md">
          <div className="w-20 h-20 bg-rose-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Compass className="w-10 h-10 text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Not Ready Yet</h2>
          <p className="text-gray-600 mb-6">
            Both partners need to complete all 12 cards before you can view the results.
          </p>
          <Button onClick={() => navigate('/app/home')}>
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </motion.div>
      </div>
    );
  }

  const getChoiceColor = (choice: Choice) => {
    if (choice === Choice.NON_NEGOTIABLE) return 'text-rose-600 font-bold';
    if (choice === Choice.IMPORTANT_FLEXIBLE) return 'text-amber-600';
    return 'text-gray-500';
  };

  const getChoiceLabel = (choice: Choice) => {
    if (choice === Choice.NON_NEGOTIABLE) return 'Non-Negotiable';
    if (choice === Choice.IMPORTANT_FLEXIBLE) return 'Important but Flexible';
    return "Don't Care";
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full mx-auto mb-6 flex items-center justify-center shadow-lg">
            <Compass className="w-10 h-10 text-white" />
          </div>
          <h1
            className="font-heading text-4xl md:text-5xl font-bold mb-4"
            style={{
              background: 'linear-gradient(to right, #dc2626, #db2777, #9333ea)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Your Compatibility Map
          </h1>
          <p className="text-gray-600 text-lg">
            Discover your shared priorities and navigate the terrain together
          </p>
        </motion.div>

        {/* Compass Snapshot */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <Card className="bg-gradient-to-br from-white to-rose-50 border-rose-200 shadow-lg">
            <CardContent className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <Sparkles className="w-6 h-6 text-rose-500" />
                <h2 className="text-2xl font-bold text-gray-800">Compass Snapshot</h2>
              </div>

              {/* Vibe Line */}
              <p className="text-lg text-gray-700 mb-6 leading-relaxed">{reveal.summary.vibeLine}</p>

              {/* Main Theme Badges */}
              <div className="flex flex-wrap gap-2 mb-6">
                {reveal.summary.mainTheme.map((theme) => (
                  <Badge key={theme} className="bg-gradient-to-r from-rose-500 to-pink-500 text-white px-3 py-1">
                    {theme}
                  </Badge>
                ))}
              </div>

              {/* Counts Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-3 bg-white rounded-lg border border-rose-100">
                  <Heart className="w-5 h-5 text-rose-500 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-rose-600">{reveal.summary.counts.northStar}</p>
                  <p className="text-xs text-gray-600">North Stars</p>
                </div>
                <div className="text-center p-3 bg-white rounded-lg border border-amber-100">
                  <MapPin className="w-5 h-5 text-amber-500 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-amber-600">{reveal.summary.counts.watchZone}</p>
                  <p className="text-xs text-gray-600">Watch Zone</p>
                </div>
                <div className="text-center p-3 bg-white rounded-lg border border-purple-100">
                  <Compass className="w-5 h-5 text-purple-500 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-purple-600">{reveal.summary.counts.compassPoint}</p>
                  <p className="text-xs text-gray-600">Compass Points</p>
                </div>
                <div className="text-center p-3 bg-white rounded-lg border border-gray-100">
                  <Eye className="w-5 h-5 text-gray-500 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-gray-600">{reveal.summary.counts.total}</p>
                  <p className="text-xs text-gray-600">Total</p>
                </div>
              </div>

              {/* Experiment Callout */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-purple-900 mb-1">Try This Next</p>
                    <p className="text-sm text-purple-800">{reveal.summary.experiment}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Heat Map Matrix */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Users className="w-6 h-6 text-rose-500" />
            Heat Map: Who Feels It First
          </h2>
          <motion.div
            className="grid md:grid-cols-2 gap-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Shared Priorities */}
            <motion.div variants={itemVariants}>
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200"
                onClick={() =>
                  setSelectedBucket({
                    title: 'Shared Priorities',
                    items: reveal.matrix.sharedPriorities.topCards,
                  })
                }
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Heart className="w-5 h-5 text-rose-500" />
                    <h3 className="font-bold text-gray-800">Shared Priorities</h3>
                  </div>
                  <p className="text-3xl font-bold text-rose-600 mb-3">{reveal.matrix.sharedPriorities.count}</p>
                  <div className="flex flex-wrap gap-2">
                    {reveal.matrix.sharedPriorities.topCards.slice(0, 3).map((card) => (
                      <Badge key={card.cardId} variant="outline" className="text-xs border-rose-300 text-rose-700">
                        {card.title}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Flexible Alignment */}
            <motion.div variants={itemVariants}>
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200"
                onClick={() =>
                  setSelectedBucket({
                    title: 'Flexible Alignment',
                    items: reveal.matrix.flexibleAlignment.topCards,
                  })
                }
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-5 h-5 text-amber-500" />
                    <h3 className="font-bold text-gray-800">Flexible Alignment</h3>
                  </div>
                  <p className="text-3xl font-bold text-amber-600 mb-3">{reveal.matrix.flexibleAlignment.count}</p>
                  <div className="flex flex-wrap gap-2">
                    {reveal.matrix.flexibleAlignment.topCards.slice(0, 3).map((card) => (
                      <Badge key={card.cardId} variant="outline" className="text-xs border-amber-300 text-amber-700">
                        {card.title}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* You Feel It First */}
            <motion.div variants={itemVariants}>
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200"
                onClick={() =>
                  setSelectedBucket({
                    title: 'You Feel It First',
                    items: reveal.matrix.youFeelItFirst.topCards,
                  })
                }
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Eye className="w-5 h-5 text-purple-500" />
                    <h3 className="font-bold text-gray-800">You Feel It First</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600 mb-3">{reveal.matrix.youFeelItFirst.count}</p>
                  <div className="flex flex-wrap gap-2">
                    {reveal.matrix.youFeelItFirst.topCards.slice(0, 3).map((card) => (
                      <Badge key={card.cardId} variant="outline" className="text-xs border-purple-300 text-purple-700">
                        {card.title}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Partner Feel It First */}
            <motion.div variants={itemVariants}>
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200"
                onClick={() =>
                  setSelectedBucket({
                    title: `${reveal.partner.name} Feels It First`,
                    items: reveal.matrix.partnerFeelItFirst.topCards,
                  })
                }
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Eye className="w-5 h-5 text-blue-500" />
                    <h3 className="font-bold text-gray-800">{reveal.partner.name} Feels It First</h3>
                  </div>
                  <p className="text-3xl font-bold text-blue-600 mb-3">{reveal.matrix.partnerFeelItFirst.count}</p>
                  <div className="flex flex-wrap gap-2">
                    {reveal.matrix.partnerFeelItFirst.topCards.slice(0, 3).map((card) => (
                      <Badge key={card.cardId} variant="outline" className="text-xs border-blue-300 text-blue-700">
                        {card.title}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Low Stakes */}
            <motion.div variants={itemVariants} className="md:col-span-2">
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-br from-gray-50 to-slate-50 border-gray-200"
                onClick={() =>
                  setSelectedBucket({
                    title: 'Low Stakes',
                    items: reveal.matrix.lowStakes.topCards,
                  })
                }
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <EyeOff className="w-5 h-5 text-gray-500" />
                    <h3 className="font-bold text-gray-800">Low Stakes</h3>
                  </div>
                  <p className="text-3xl font-bold text-gray-600 mb-3">{reveal.matrix.lowStakes.count}</p>
                  <div className="flex flex-wrap gap-2">
                    {reveal.matrix.lowStakes.topCards.slice(0, 3).map((card) => (
                      <Badge key={card.cardId} variant="outline" className="text-xs border-gray-300 text-gray-700">
                        {card.title}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Top Conversations */}
        {reveal.topConversations && reveal.topConversations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Compass className="w-6 h-6 text-rose-500" />
              Top Conversations to Have
            </h2>
            <motion.div className="space-y-4" variants={containerVariants} initial="hidden" animate="visible">
              {reveal.topConversations.map((conv, index) => (
                <motion.div key={conv.cardId} variants={itemVariants}>
                  <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-amber-200 text-amber-700 font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 mb-2">{conv.title}</h3>
                          <p className="text-gray-700 text-sm mb-3">{conv.scenario}</p>
                          <div className="flex gap-4 text-sm mb-3">
                            <div>
                              <span className="text-gray-500">You: </span>
                              <span className={getChoiceColor(conv.youChoice)}>
                                {getChoiceLabel(conv.youChoice)}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">{reveal.partner.name}: </span>
                              <span className={getChoiceColor(conv.partnerChoice)}>
                                {getChoiceLabel(conv.partnerChoice)}
                              </span>
                            </div>
                          </div>
                          <div className="bg-white/70 rounded-lg p-3 border border-amber-200">
                            <p className="text-sm text-gray-700 italic">{conv.prompt}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {/* Full Comparison (Accordion) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-12"
        >
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="full-comparison" className="border rounded-lg px-4 bg-white">
              <AccordionTrigger className="text-xl font-bold text-gray-800">
                Full Comparison ({reveal.fullComparison.length} cards)
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pt-4">
                  {reveal.fullComparison.map((item, index) => (
                    <Card
                      key={item.card.id}
                      className={
                        item.isNorthStar
                          ? 'border-rose-200 bg-rose-50/50'
                          : item.isTerrain
                          ? 'border-amber-200 bg-amber-50/50'
                          : 'border-gray-200'
                      }
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <span className="text-gray-400 font-mono text-sm">{index + 1}</span>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 mb-1">{item.card.title}</h4>
                            <div className="flex gap-4 text-xs">
                              <span>
                                <span className="text-gray-500">You: </span>
                                <span className={getChoiceColor(item.userChoice!)}>
                                  {getChoiceLabel(item.userChoice!)}
                                </span>
                              </span>
                              <span>
                                <span className="text-gray-500">{reveal.partner.name}: </span>
                                <span className={getChoiceColor(item.partnerChoice!)}>
                                  {getChoiceLabel(item.partnerChoice!)}
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex gap-4 justify-center"
        >
          <Button onClick={() => navigate('/app/home')} variant="outline">
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <Button onClick={() => navigate('/app/date-night')}>
            Plan a Date Night
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      </div>

      {/* Matrix Bucket Details Dialog */}
      <Dialog open={!!selectedBucket} onOpenChange={() => setSelectedBucket(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedBucket?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {selectedBucket?.items.map((card) => (
              <Card key={card.cardId} className="border-gray-200">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">{card.title}</h4>
                  <div className="flex gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">You: </span>
                      <span className={getChoiceColor(card.youChoice)}>
                        {getChoiceLabel(card.youChoice)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">{reveal?.partner.name}: </span>
                      <span className={getChoiceColor(card.partnerChoice)}>
                        {getChoiceLabel(card.partnerChoice)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
