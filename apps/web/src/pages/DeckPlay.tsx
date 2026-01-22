import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowUp, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import api from '@/lib/api';
import { Card as CardType, Choice, DeckProgress, Deck } from '@/types';

export default function DeckPlayPage() {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<'left' | 'up' | 'right' | null>(null);

  const { data: deck } = useQuery({
    queryKey: ['deck', deckId],
    queryFn: async () => {
      const response = await api.get<Deck>(`/decks/${deckId}`);
      return response.data;
    },
  });

  const { data: cards } = useQuery({
    queryKey: ['deck-cards', deckId],
    queryFn: async () => {
      const response = await api.get<CardType[]>(`/decks/${deckId}/cards`);
      return response.data;
    },
  });

  const { data: progress } = useQuery({
    queryKey: ['deck-progress', deckId],
    queryFn: async () => {
      const response = await api.get<DeckProgress>(`/decks/${deckId}/progress`);
      return response.data;
    },
  });

  const saveResponseMutation = useMutation({
    mutationFn: async ({ cardId, choice }: { cardId: string; choice: Choice }) => {
      await api.post('/responses', { deckId, cardId, choice });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deck-progress', deckId] });
    },
  });

  const completeDeckMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/decks/${deckId}/complete`);
    },
    onSuccess: () => {
      toast({
        title: 'Deck completed!',
        description: 'You can now view the reveal when your partner finishes.',
      });
      navigate(`/app/decks/${deckId}/reveal`);
    },
  });

  useEffect(() => {
    if (progress?.isCompleted) {
      navigate(`/app/decks/${deckId}/reveal`);
    }
  }, [progress, deckId, navigate]);

  const handleSwipe = (choice: Choice) => {
    if (!cards || currentIndex >= cards.length) return;

    const currentCard = cards[currentIndex];
    saveResponseMutation.mutate({ cardId: currentCard.id, choice });

    if (currentIndex === cards.length - 1) {
      // Last card
      setTimeout(() => {
        completeDeckMutation.mutate();
      }, 500);
    } else {
      setCurrentIndex((prev) => prev + 1);
    }

    setDirection(null);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      handleSwipe(Choice.DONT_CARE);
    } else if (e.key === 'ArrowUp') {
      handleSwipe(Choice.IMPORTANT_FLEXIBLE);
    } else if (e.key === 'ArrowRight') {
      handleSwipe(Choice.NON_NEGOTIABLE);
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, cards]);

  if (!cards || !deck) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p>Loading deck...</p>
      </div>
    );
  }

  if (currentIndex >= cards.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Check className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="font-heading text-2xl font-bold mb-2">Deck Complete!</h2>
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];
  const progressPercent = ((currentIndex + 1) / cards.length) * 100;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate('/app/categories')} className="mb-4">
          ← Back to Categories
        </Button>

        <div className="mb-2">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>{deck.name}</span>
            <span>
              {currentIndex + 1} / {cards.length}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-gradient-to-r from-rose-400 to-pink-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* Card Stack */}
      <div className="relative h-[500px] mb-8">
        {/* Stack preview - next 2 cards */}
        {cards[currentIndex + 2] && (
          <motion.div
            key={`stack-${currentIndex + 2}`}
            className="absolute inset-0 pointer-events-none"
            initial={{ scale: 0.85, y: 30, opacity: 0 }}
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
          setDirection={setDirection}
        />
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleSwipe(Choice.DONT_CARE)}
          className="flex flex-col items-center gap-3 px-4 py-6 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-300 hover:border-gray-400 hover:shadow-lg transition-all group"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center shadow-md group-hover:shadow-xl transition-shadow">
            <ArrowLeft className="w-6 h-6 text-white" />
          </div>
          <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">Don't Care</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleSwipe(Choice.IMPORTANT_FLEXIBLE)}
          className="flex flex-col items-center gap-3 px-4 py-6 rounded-2xl bg-gradient-to-br from-amber-50 to-yellow-100 border-2 border-amber-300 hover:border-amber-400 hover:shadow-lg transition-all group"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-md group-hover:shadow-xl transition-shadow">
            <ArrowUp className="w-6 h-6 text-white" />
          </div>
          <span className="text-sm font-medium text-amber-700 group-hover:text-amber-900 text-center leading-tight">Important<br />but Flexible</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleSwipe(Choice.NON_NEGOTIABLE)}
          className="flex flex-col items-center gap-3 px-4 py-6 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-100 border-2 border-rose-300 hover:border-rose-400 hover:shadow-lg transition-all group"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center shadow-md group-hover:shadow-xl transition-shadow">
            <ArrowRight className="w-6 h-6 text-white" />
          </div>
          <span className="text-sm font-medium text-rose-700 group-hover:text-rose-900">Non-Negotiable</span>
        </motion.button>
      </div>

      {/* Keyboard Hint */}
      <div className="text-center">
        <p className="text-xs text-gray-500 flex items-center justify-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1">
            <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs font-mono">←</kbd>
            <span>Don't Care</span>
          </span>
          <span className="text-gray-300">|</span>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs font-mono">↑</kbd>
            <span>Important</span>
          </span>
          <span className="text-gray-300">|</span>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs font-mono">→</kbd>
            <span>Non-Negotiable</span>
          </span>
        </p>
      </div>
    </div>
  );
}

interface SwipeCardProps {
  card: CardType;
  onSwipe: (choice: Choice) => void;
  direction: 'left' | 'up' | 'right' | null;
  setDirection: (dir: 'left' | 'up' | 'right' | null) => void;
}

function SwipeCard({ card, onSwipe, direction, setDirection }: SwipeCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateZ = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0.5, 1, 1, 1, 0.5]);

  const handleDragEnd = (_event: any, info: PanInfo) => {
    const threshold = 100;

    if (Math.abs(info.offset.x) > threshold) {
      if (info.offset.x > 0) {
        setDirection('right');
        setTimeout(() => onSwipe(Choice.NON_NEGOTIABLE), 200);
      } else {
        setDirection('left');
        setTimeout(() => onSwipe(Choice.DONT_CARE), 200);
      }
    } else if (info.offset.y < -threshold) {
      setDirection('up');
      setTimeout(() => onSwipe(Choice.IMPORTANT_FLEXIBLE), 200);
    } else {
      x.set(0);
      y.set(0);
    }
  };

  return (
    <motion.div
      className="absolute inset-0 swipe-card cursor-grab active:cursor-grabbing"
      initial={{ scale: 0.95, y: 50, opacity: 0 }}
      animate={{
        scale: direction ? 0.95 : 1,
        y: direction ? 0 : 0,
        opacity: direction ? 0 : 1,
        x: direction === 'left' ? -500 : direction === 'right' ? 500 : 0,
        rotateZ: direction === 'left' ? -20 : direction === 'right' ? 20 : 0,
      }}
      style={{
        x,
        y,
        rotateZ,
        opacity,
        zIndex: 10,
      }}
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      transition={{ 
        type: 'spring',
        stiffness: 300,
        damping: 30,
        opacity: { duration: 0.2 },
      }}
    >
      <Card className="h-full shadow-2xl bg-gradient-to-br from-white to-pink-50 border-2">
        <CardContent className="p-8 h-full flex flex-col justify-center">
          <h2 className="font-heading text-3xl font-bold mb-6 text-gray-900">{card.title}</h2>

          <p className="text-lg text-gray-700 mb-6 leading-relaxed">{card.scenario}</p>

          <div className="mt-auto pt-6 border-t">
            <p className="text-sm text-gray-600 italic">{card.whyItMatters}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
