import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Clock, CheckCircle2, Eye, Loader2, Copy, Check } from 'lucide-react';
import { FAB } from '@/components/FAB';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import api from '@/lib/api';
import { Journey, JourneyStatus } from '@/types';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Home() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [createdJourneyId, setCreatedJourneyId] = useState('');

  // Fetch journeys (no couple check needed!)
  const { data: journeys, isLoading } = useQuery<Journey[]>({
    queryKey: ['journeys'],
    queryFn: async () => {
      const response = await api.get('/journeys');
      return response.data;
    },
  });

  // Create journey mutation
  const createJourneyMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/journeys');
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['journeys'] });
      setInviteLink(data.inviteLink);
      setCreatedJourneyId(data.journey.id);
      setShowInviteModal(true);
      toast({
        title: 'Journey Created! 🎉',
        description: '12 cards have been selected. Share the invite link with your partner!',
      });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to create journey. Please try again.';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    },
  });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopiedLink(true);
      toast({
        title: 'Copied!',
        description: 'Invite link copied to clipboard',
      });
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to copy link',
        variant: 'destructive',
      });
    }
  };

  const handleOpenJourney = () => {
    setShowInviteModal(false);
    navigate(`/app/journeys/${createdJourneyId}/play`);
  };

  const getStatusBadge = (status: JourneyStatus) => {
    const badges = {
      [JourneyStatus.DRAFT]: { text: 'Draft', color: 'bg-gray-100 text-gray-700' },
      [JourneyStatus.IN_PROGRESS]: { text: 'In Progress', color: 'bg-blue-100 text-blue-700' },
      [JourneyStatus.WAITING_FOR_PARTNER]: {
        text: 'Waiting for Partner',
        color: 'bg-amber-100 text-amber-700',
      },
      [JourneyStatus.READY_TO_REVEAL]: {
        text: 'Ready to Reveal',
        color: 'bg-green-100 text-green-700',
      },
      [JourneyStatus.REVEALED]: { text: 'Revealed', color: 'bg-purple-100 text-purple-700' },
    };

    const badge = badges[status];
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <Loader2 className="w-12 h-12 text-rose-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your journeys...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1
            className="font-heading text-4xl md:text-5xl font-bold mb-2"
            style={{
              background: 'linear-gradient(to right, #dc2626, #db2777, #9333ea)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Your Journeys
          </h1>
          <p className="text-gray-600">
            Explore values, discover alignment, and deepen your connection
          </p>
        </motion.div>

        {/* Journeys List */}
        {!journeys || journeys.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-rose-100 to-pink-100 rounded-full mx-auto mb-6 flex items-center justify-center">
              <Clock className="w-12 h-12 text-rose-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No Journeys Yet</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Start your first journey together! Click the button below to create a new journey with
              12 randomly selected cards.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {journeys.map((journey, index) => (
              <motion.div
                key={journey.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {getStatusBadge(journey.status)}
                          <span className="text-sm text-gray-500">
                            {formatDate(journey.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Created by {journey.createdBy.name}
                        </p>
                      </div>
                    </div>

                    {/* Progress Indicators */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-blue-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-blue-500 rounded-full" />
                          <p className="text-xs font-medium text-blue-700">You</p>
                        </div>
                        <p className="text-lg font-bold text-blue-900">
                          {journey.myProgress.responseCount}/12
                        </p>
                        {journey.myProgress.completed && (
                          <div className="flex items-center gap-1 text-xs text-blue-700 mt-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Completed</span>
                          </div>
                        )}
                      </div>

                      <div className="bg-pink-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-pink-500 rounded-full" />
                          <p className="text-xs font-medium text-pink-700">Partner</p>
                        </div>
                        {journey.partnerProgress ? (
                          <>
                            <p className="text-lg font-bold text-pink-900">
                              {journey.partnerProgress.responseCount}/12
                            </p>
                            {journey.partnerProgress.completed && (
                              <div className="flex items-center gap-1 text-xs text-pink-700 mt-1">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Completed</span>
                              </div>
                            )}
                          </>
                        ) : (
                          <p className="text-sm text-pink-700">Not joined</p>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {journey.status === JourneyStatus.READY_TO_REVEAL ||
                      journey.status === JourneyStatus.REVEALED ? (
                        <Button
                          onClick={() => navigate(`/app/journeys/${journey.id}/reveal`)}
                          className="flex-1"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Results
                        </Button>
                      ) : (
                        <>
                          {!journey.myProgress.completed && (
                            <Button
                              onClick={() => navigate(`/app/journeys/${journey.id}/play`)}
                              className="flex-1"
                            >
                              {journey.myProgress.responseCount > 0 ? 'Continue' : 'Start'}
                            </Button>
                          )}
                          {journey.myProgress.completed &&
                            journey.status === JourneyStatus.WAITING_FOR_PARTNER && (
                              <div className="flex-1 flex items-center justify-center text-sm text-gray-600">
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Waiting for partner...
                              </div>
                            )}
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* FAB */}
        <FAB onClick={() => createJourneyMutation.mutate()} loading={createJourneyMutation.isPending} />

        {/* Invite Modal */}
        <AlertDialog open={showInviteModal} onOpenChange={setShowInviteModal}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Journey Created! 🎉</AlertDialogTitle>
              <AlertDialogDescription>
                Share this invite link with your partner so they can join your journey.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Invite Link:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inviteLink}
                  readOnly
                  className="flex-1 px-3 py-2 bg-white border rounded text-sm"
                />
                <Button onClick={handleCopyLink} variant="outline" size="sm">
                  {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <AlertDialogFooter>
              <Button onClick={handleOpenJourney} className="w-full">
                Open Journey
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
