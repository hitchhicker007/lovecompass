import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Compass, Heart, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuthStore } from '@/store/auth';
import api from '@/lib/api';

export default function JoinJourney() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuthStore();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [journeyId, setJourneyId] = useState<string>('');

  // Join journey mutation
  const joinMutation = useMutation({
    mutationFn: async (token: string) => {
      const response = await api.post('/journeys/join', { token });
      return response.data;
    },
    onSuccess: (data) => {
      setJourneyId(data.journeyId);
      setStatus('success');
      toast({
        title: 'Joined Journey! 🎉',
        description: data.message,
      });
    },
    onError: (error: any) => {
      setStatus('error');
      const message = error.response?.data?.message || 'Failed to join journey';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    },
  });

  useEffect(() => {
    // ProtectedRoute ensures user is logged in, so just join automatically
    if (token && user) {
      joinMutation.mutate(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full mx-auto mb-6 flex items-center justify-center shadow-lg">
            <Compass className="w-12 h-12 text-white animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Joining Journey...</h2>
          <p className="text-gray-600">Please wait while we set things up</p>
        </motion.div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md p-8"
        >
          <div className="w-24 h-24 bg-rose-100 rounded-full mx-auto mb-6 flex items-center justify-center">
            <XCircle className="w-12 h-12 text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Unable to Join</h2>
          <p className="text-gray-600 mb-6">
            This invite link may be invalid or expired. Please check with your partner and request a
            new link.
          </p>
          <Button onClick={() => navigate('/app/home')}>Go to Home</Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md p-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full mx-auto mb-6 flex items-center justify-center shadow-lg"
        >
          <CheckCircle2 className="w-12 h-12 text-white" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Successfully Joined! 🎉</h2>
          <p className="text-gray-600 mb-8">
            You're now part of this journey. Start exploring the cards and discover your shared values!
          </p>

          <div className="flex flex-col gap-3">
            <Button
              onClick={() => navigate(`/app/journeys/${journeyId}/play`)}
              className="w-full"
              size="lg"
            >
              <Heart className="w-5 h-5 mr-2" />
              Start Journey
            </Button>
            <Button
              onClick={() => navigate('/app/home')}
              variant="outline"
              className="w-full"
            >
              Go to Home
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
