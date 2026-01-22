import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Users, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import api from '@/lib/api';
import { Couple } from '@/types';

export default function OnboardingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [inviteCode, setInviteCode] = useState('');
  const [copied, setCopied] = useState(false);

  const inviteCodeFromUrl = searchParams.get('code');

  const { data: couple, isLoading } = useQuery({
    queryKey: ['my-couple'],
    queryFn: async () => {
      const response = await api.get<Couple>('/couples/my-couple');
      return response.data;
    },
  });

  useEffect(() => {
    if (couple && couple.members.length === 2) {
      navigate('/app/categories');
    }
  }, [couple, navigate]);

  const createCoupleMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/couples/create');
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-couple'] });
      toast({
        title: 'Couple created!',
        description: 'Now invite your partner to join.',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.response?.data?.message || 'Failed to create couple',
      });
    },
  });

  const createInviteMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/couples/invite');
      return response.data;
    },
    onSuccess: (data) => {
      setInviteCode(data.code);
      toast({
        title: 'Invite created!',
        description: 'Share the code or link with your partner.',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.response?.data?.message || 'Failed to create invite',
      });
    },
  });

  const joinCoupleMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await api.post('/couples/join', { code });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-couple'] });
      toast({
        title: 'Joined successfully!',
        description: 'Welcome to your couple.',
      });
      navigate('/app/categories');
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.response?.data?.message || 'Failed to join couple',
      });
    },
  });

  const handleCreateCouple = () => {
    createCoupleMutation.mutate();
  };

  const handleCreateInvite = () => {
    createInviteMutation.mutate();
  };

  const handleJoinCouple = () => {
    const code = inviteCodeFromUrl || inviteCode;
    if (code) {
      joinCoupleMutation.mutate(code);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: 'Copied!',
      description: 'Invite code copied to clipboard',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p>Loading...</p>
      </div>
    );
  }

  const hasCouple = couple && couple.members.length > 0;
  const isWaitingForPartner = hasCouple && couple.members.length === 1;

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full mb-4">
            <Users className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-heading text-4xl font-bold mb-2">Set Up Your Couple</h1>
          <p className="text-gray-600">
            Create your couple profile or join using an invite code
          </p>
        </div>

        <div className="space-y-6">
          {!hasCouple && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Create a New Couple</CardTitle>
                  <CardDescription>
                    Start fresh and invite your partner to join you
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={handleCreateCouple}
                    disabled={createCoupleMutation.isPending}
                    className="w-full"
                  >
                    {createCoupleMutation.isPending ? 'Creating...' : 'Create Couple'}
                  </Button>
                </CardContent>
              </Card>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Join Existing Couple</CardTitle>
                  <CardDescription>
                    Have an invite code? Enter it below to join
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="code">Invite Code</Label>
                    <Input
                      id="code"
                      value={inviteCodeFromUrl || inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="Enter 10-character code"
                      className="mt-1"
                      disabled={!!inviteCodeFromUrl}
                    />
                  </div>
                  <Button
                    onClick={handleJoinCouple}
                    disabled={
                      joinCoupleMutation.isPending ||
                      (!inviteCodeFromUrl && inviteCode.length !== 10)
                    }
                    className="w-full"
                  >
                    {joinCoupleMutation.isPending ? 'Joining...' : 'Join Couple'}
                  </Button>
                </CardContent>
              </Card>
            </>
          )}

          {isWaitingForPartner && (
            <Card>
              <CardHeader>
                <CardTitle>Invite Your Partner</CardTitle>
                <CardDescription>
                  Share this code or link with your partner so they can join
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!inviteCode && (
                  <Button
                    onClick={handleCreateInvite}
                    disabled={createInviteMutation.isPending}
                    className="w-full"
                  >
                    {createInviteMutation.isPending ? 'Generating...' : 'Generate Invite Code'}
                  </Button>
                )}

                {inviteCode && (
                  <div className="space-y-3">
                    <div>
                      <Label>Invite Code</Label>
                      <div className="flex gap-2 mt-1">
                        <Input value={inviteCode} readOnly className="font-mono" />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleCopyCode(inviteCode)}
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div>
                      <Label>Invite Link</Label>
                      <div className="flex gap-2 mt-1">
                        <Input
                          value={`${window.location.origin}/join/${inviteCode}`}
                          readOnly
                          className="text-sm"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() =>
                            handleCopyCode(`${window.location.origin}/join/${inviteCode}`)
                          }
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground">
                      Waiting for your partner to join...
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </motion.div>
    </div>
  );
}
