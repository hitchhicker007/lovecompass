import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Calendar, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';
import { DateIdea } from '@/types';

const allTags = [
  'Adventure',
  'Cozy',
  'Active',
  'Relaxed',
  'Creative',
  'Social',
  'Romantic',
  'Growth',
  'Fun',
  'Cultural',
  'Nature',
  'Food',
];

export default function DateNightPage() {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const { data: dateIdeas, isLoading } = useQuery({
    queryKey: ['date-ideas', selectedTags],
    queryFn: async () => {
      const tags = selectedTags.length > 0 ? selectedTags.join(',') : undefined;
      const response = await api.get<DateIdea[]>('/date-ideas', {
        params: { tags },
      });
      return response.data;
    },
  });

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const getPriceLevelDisplay = (level: string) => {
    switch (level) {
      case 'FREE':
        return { text: 'Free', color: 'bg-green-100 text-green-800' };
      case 'LOW':
        return { text: '$', color: 'bg-blue-100 text-blue-800' };
      case 'MEDIUM':
        return { text: '$$', color: 'bg-yellow-100 text-yellow-800' };
      case 'HIGH':
        return { text: '$$$', color: 'bg-purple-100 text-purple-800' };
      default:
        return { text: level, color: 'bg-gray-100 text-gray-800' };
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-block mb-4"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center shadow-xl">
              <Calendar className="w-10 h-10 text-white" />
            </div>
          </motion.div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-3">
            Date Night Ideas
          </h1>
          <p className="text-lg text-gray-600">
            Curated experiences based on your shared values
          </p>
        </div>

        {/* Filter Tags */}
        <div className="mb-8">
          <h3 className="font-heading text-lg font-semibold mb-3">Filter by vibe:</h3>
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <Button
                key={tag}
                variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                size="sm"
                onClick={() => toggleTag(tag)}
                className="rounded-full"
              >
                {tag}
              </Button>
            ))}
          </div>
        </div>

        {/* Date Ideas Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <p>Loading date ideas...</p>
          </div>
        ) : dateIdeas && dateIdeas.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dateIdeas.map((idea, index) => {
              const priceInfo = getPriceLevelDisplay(idea.priceLevel);

              return (
                <motion.div
                  key={idea.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="h-full hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-pink-500" />
                          <span className={`text-xs px-2 py-1 rounded-full ${priceInfo.color}`}>
                            {priceInfo.text}
                          </span>
                        </div>
                      </div>
                      <CardTitle className="text-xl">{idea.title}</CardTitle>
                      <CardDescription className="line-clamp-3">
                        {idea.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-1">
                        {(idea.tags as string[]).slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="mt-3 text-sm text-gray-600">
                        <span className="font-medium">Vibe:</span> {idea.vibe}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-gray-600">
                No date ideas match your filters. Try removing some tags!
              </p>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
}
