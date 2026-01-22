import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowUp, ArrowRight, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import api from '@/lib/api';
import { JourneyCard, Choice, JourneyDetails } from '@/types';

export default function JourneyPlay() {
  const { journeyId } = useParams<{ journeyId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<'left' | 'up' | 'right' | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Fetch journey details
  const { data: journey, isLoading } = useQuery<JourneyDetails>({
    queryKey: ['journey', journeyId],
    queryFn: async () => {
      const response = await api.get(`/journeys/${journeyId}`);
      return response.data;
    },
  });

  // Find first unanswered card
  useEffect(() => {
    if (journey?.cards) {
      const firstUnanswered = journey.cards.findIndex((card) => !card.response);
      if (firstUnanswered !== -1) {
        setCurrentIndex(firstUnanswered);
      }
    }
  }, [journey]);

  // Save response mutation
  const saveResponseMutation = useMutation({
    mutationFn: async ({ cardId, choice }: { cardId: string; choice: Choice }) => {
      const response = await api.post(`/journeys/${journeyId}/responses`, {
        cardId,
        choice,
      });
      return response.data;
    },
    // Don't invalidate queries immediately to avoid refetch during swiping
  });

  // Complete journey mutation
  const completeJourneyMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post(`/journeys/${journeyId}/complete`);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['journeys'] });
      toast({
        title: 'Journey Completed! 🎉',
        description: data.message,
      });
      navigate('/app/home');
    },
  });

  const handleSwipe = async (choice: Choice) => {
    // Prevent duplicate swipes during animation
    if (isAnimating || !journey || !journey.cards[currentIndex]) return;

    const card = journey.cards[currentIndex];
    setIsAnimating(true);
    
    // Set direction for animation
    if (choice === Choice.DONT_CARE) setDirection('left');
    else if (choice === Choice.IMPORTANT_FLEXIBLE) setDirection('up');
    else setDirection('right');

    // Move to next card after animation completes
    setTimeout(() => {
      setDirection(null);
      setIsAnimating(false);
      if (currentIndex < journey.cards.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      }
    }, 300);

    // Save response in background (don't await to avoid blocking)
    saveResponseMutation.mutate(
      {
        cardId: card.id,
        choice,
      },
      {
        onSuccess: () => {
          // Check if this was the last card
          if (currentIndex >= journey.cards.length - 1) {
            completeJourneyMutation.mutate();
          }
        },
        onError: (error: any) => {
          setIsAnimating(false);
          toast({
            title: 'Error',
            description: error.response?.data?.message || 'Failed to save response',
            variant: 'destructive',
          });
        },
      }
    );
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handleSwipe(Choice.DONT_CARE);
      else if (e.key === 'ArrowUp') handleSwipe(Choice.IMPORTANT_FLEXIBLE);
      else if (e.key === 'ArrowRight') handleSwipe(Choice.NON_NEGOTIABLE);
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentIndex, journey]);

  if (isLoading || !journey) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <Loader2 className="w-12 h-12 text-rose-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading journey...</p>
        </motion.div>
      </div>
    );
  }

  const cards = journey.cards;
  const currentCard = cards[currentIndex];
  const progress = ((currentIndex + 1) / cards.length) * 100;

  // If no current card, show loading or completion
  if (!currentCard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <Loader2 className="w-12 h-12 text-rose-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Processing...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Card {currentIndex + 1} of {cards.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-rose-500 to-pink-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Card Stack */}
        <div className="relative h-[500px] mb-8">
          {/* Third card (bottom of stack) */}
          {cards[currentIndex + 2] && (
            <motion.div
              key={`third-${currentIndex + 2}`}
              className="absolute inset-0 pointer-events-none"
              initial={{ scale: 0.9, y: 20, opacity: 0.3 }}
              animate={{ scale: 0.9, y: 20, opacity: 0.3 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              style={{ zIndex: 1 }}
            >
              <Card className="h-full shadow-xl bg-gradient-to-br from-white to-pink-50 border-2">
                <CardContent className="p-8 h-full flex items-center justify-center">
                  <div className="w-full h-full bg-gray-100 rounded-lg" />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Next card */}
          {cards[currentIndex + 1] && (
            <motion.div
              key={`next-${currentIndex + 1}`}
              className="absolute inset-0 pointer-events-none"
              initial={{ scale: 0.9, y: 20, opacity: 0.3 }}
              animate={{ scale: 0.95, y: 10, opacity: 0.6 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              style={{ zIndex: 2 }}
            >
              <Card className="h-full shadow-xl bg-gradient-to-br from-white to-pink-50 border-2">
                <CardContent className="p-8 h-full flex items-center justify-center">
                  <div className="w-full h-full bg-gray-50 rounded-lg" />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Current card */}
          <SwipeCard
            key={currentCard.id}
            card={currentCard}
            onSwipe={handleSwipe}
            direction={direction}
          />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <motion.button
            whileHover={!isAnimating ? { scale: 1.05 } : {}}
            whileTap={!isAnimating ? { scale: 0.95 } : {}}
            onClick={() => handleSwipe(Choice.DONT_CARE)}
            disabled={isAnimating}
            className="flex flex-col items-center gap-3 px-4 py-6 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-300 hover:border-gray-400 hover:shadow-lg transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center shadow-md group-hover:shadow-xl transition-shadow">
              <ArrowLeft className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
              Don't Care
            </span>
          </motion.button>

          <motion.button
            whileHover={!isAnimating ? { scale: 1.05 } : {}}
            whileTap={!isAnimating ? { scale: 0.95 } : {}}
            onClick={() => handleSwipe(Choice.IMPORTANT_FLEXIBLE)}
            disabled={isAnimating}
            className="flex flex-col items-center gap-3 px-4 py-6 rounded-2xl bg-gradient-to-br from-amber-50 to-yellow-100 border-2 border-amber-300 hover:border-amber-400 hover:shadow-lg transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-md group-hover:shadow-xl transition-shadow">
              <ArrowUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-amber-700 group-hover:text-amber-900 text-center leading-tight">
              Important<br />but Flexible
            </span>
          </motion.button>

          <motion.button
            whileHover={!isAnimating ? { scale: 1.05 } : {}}
            whileTap={!isAnimating ? { scale: 0.95 } : {}}
            onClick={() => handleSwipe(Choice.NON_NEGOTIABLE)}
            disabled={isAnimating}
            className="flex flex-col items-center gap-3 px-4 py-6 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-100 border-2 border-rose-300 hover:border-rose-400 hover:shadow-lg transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center shadow-md group-hover:shadow-xl transition-shadow">
              <ArrowRight className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-rose-700 group-hover:text-rose-900">
              Non-Negotiable
            </span>
          </motion.button>
        </div>

        {/* Keyboard Hint */}
        <div className="text-center">
          <p className="text-xs text-gray-500 flex items-center justify-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs font-mono">
                ←
              </kbd>
              <span>Don't Care</span>
            </span>
            <span className="text-gray-300">|</span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs font-mono">
                ↑
              </kbd>
              <span>Important</span>
            </span>
            <span className="text-gray-300">|</span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs font-mono">
                →
              </kbd>
              <span>Non-Negotiable</span>
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

// Swipe Card Component
interface SwipeCardProps {
  card: JourneyCard;
  onSwipe: (choice: Choice) => void;
  direction: 'left' | 'up' | 'right' | null;
}

function SwipeCard({ card, onSwipe, direction }: SwipeCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateZ = useTransform(x, [-200, 200], [-30, 30]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0.5, 1, 1, 1, 0.5]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    const threshold = 100;
    
    if (Math.abs(info.offset.x) > threshold) {
      if (info.offset.x < 0) {
        onSwipe(Choice.DONT_CARE);
      } else {
        onSwipe(Choice.NON_NEGOTIABLE);
      }
    } else if (info.offset.y < -threshold) {
      onSwipe(Choice.IMPORTANT_FLEXIBLE);
    } else {
      // Reset position
      x.set(0);
      y.set(0);
    }
  };

  return (
    <motion.div
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      style={{
        x,
        y,
        rotateZ,
        opacity,
        zIndex: 10,
      }}
      animate={
        direction === 'left'
          ? { x: -500, opacity: 0 }
          : direction === 'right'
          ? { x: 500, opacity: 0 }
          : direction === 'up'
          ? { y: -500, opacity: 0 }
          : {}
      }
      transition={{ duration: 0.3 }}
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
    >
      <Card className="h-full shadow-2xl bg-gradient-to-br from-white to-pink-50 border-2 border-rose-200">
        <CardContent className="p-8 h-full flex flex-col justify-center">
          <h2 className="font-heading text-3xl font-bold mb-6 text-gray-900">{card.title}</h2>
          <p className="text-lg text-gray-700 mb-6 leading-relaxed">{card.scenario}</p>
          <div className="mt-auto">
            <p className="text-sm text-gray-500 italic">{card.whyItMatters}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
