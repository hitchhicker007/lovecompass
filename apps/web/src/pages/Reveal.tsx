import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Star, Mountain, MessageSquare, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import api from '@/lib/api';
import { RevealData } from '@/types';

export default function RevealPage() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();

  const { data: reveal, isLoading, error } = useQuery({
    queryKey: ['deck-reveal', deckId],
    queryFn: async () => {
      const response = await api.get<RevealData>(`/decks/${deckId}/reveal`);
      return response.data;
    },
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p>Loading reveal...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto text-center">
        <Card>
          <CardHeader>
            <CardTitle>Waiting for Partner</CardTitle>
            <CardDescription>
              Your partner needs to complete this deck before you can see the reveal.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/app/categories')}>Back to Categories</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!reveal) return null;

  const { northStars, terrain, compassPoints } = reveal;

  return (
    <div className="max-w-4xl mx-auto">
      <Button variant="ghost" onClick={() => navigate('/app/categories')} className="mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Categories
      </Button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-block mb-4"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center shadow-xl">
              <Star className="w-10 h-10 text-white" />
            </div>
          </motion.div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-3">
            Your Compatibility Map
          </h1>
          <p className="text-lg text-gray-600">
            Discover your shared values and areas to explore together
          </p>
        </div>

        {/* North Stars Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-heading text-2xl font-bold">North Stars</h2>
              <p className="text-gray-600">Your shared values and aligned perspectives</p>
            </div>
          </div>

          {northStars.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-gray-600">
                No perfect matches in this deck. That's okay - differences can be beautiful!
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {northStars.map((item, index) => (
                <motion.div
                  key={item.card.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                >
                  <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
                    <CardHeader>
                      <CardTitle className="text-lg">{item.card.title}</CardTitle>
                      <CardDescription>{item.card.scenario}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="inline-block bg-yellow-100 text-yellow-800 text-sm px-3 py-1 rounded-full">
                        Both: {item.userChoice.replace(/_/g, ' ')}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Terrain Section */}
        {terrain.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-2xl flex items-center justify-center">
                <Mountain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-heading text-2xl font-bold">Terrain to Navigate</h2>
                <p className="text-gray-600">Areas where you see things differently</p>
              </div>
            </div>

            <div className="space-y-4">
              {terrain.slice(0, 5).map((item, index) => (
                <motion.div
                  key={item.card.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                >
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">{item.card.title}</CardTitle>
                      <CardDescription>{item.card.scenario}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-2 flex-wrap">
                        <div className="bg-rose-100 text-rose-800 text-sm px-3 py-1 rounded-full">
                          You: {item.userChoice.replace(/_/g, ' ')}
                        </div>
                        <div className="bg-purple-100 text-purple-800 text-sm px-3 py-1 rounded-full">
                          Partner: {item.partnerChoice.replace(/_/g, ' ')}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Compass Points Section */}
        {compassPoints.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-rose-500 rounded-2xl flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-heading text-2xl font-bold">Compass Points</h2>
                <p className="text-gray-600">Conversation starters for your differences</p>
              </div>
            </div>

            <Card className="bg-gradient-to-br from-pink-50 to-rose-50">
              <CardContent className="p-6">
                <ul className="space-y-4">
                  {compassPoints.map((point, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                      className="flex gap-3"
                    >
                      <span className="flex-shrink-0 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </span>
                      <p className="text-gray-700">{point}</p>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* CTA */}
        <div className="text-center">
          <Button size="lg" onClick={() => navigate('/app/date-night')}>
            Explore Date Ideas →
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
