import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Heart, MapPin, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth';

export default function LandingPage() {
  const { accessToken } = useAuthStore();

  return (
    <div className="min-h-screen animated-gradient noise-overlay relative overflow-hidden">
      {/* Navigation */}
      <nav className="relative z-10 border-b bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Compass className="w-6 h-6 text-primary" />
              <span className="font-heading font-bold text-xl">Love Compass</span>
            </div>

            <div className="flex gap-3">
              {accessToken ? (
                <Link to="/app/categories">
                  <Button>Go to App</Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth">
                    <Button variant="ghost">Log In</Button>
                  </Link>
                  <Link to="/auth">
                    <Button>Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-block mb-6"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center shadow-xl">
              <Compass className="w-10 h-10 text-white" />
            </div>
          </motion.div>

          <h1 className="font-heading text-5xl md:text-7xl font-bold mb-6 leading-tight pb-3" style={{ 
            background: 'linear-gradient(to right, rgb(225, 29, 72), rgb(219, 39, 119), rgb(147, 51, 234))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            paddingBottom: '0.2em'
          }}>
            Find Your North Star Together
          </h1>

          <p className="text-xl md:text-2xl text-gray-700 mb-8 leading-relaxed">
            Discover what truly matters to both of you. Swipe through scenarios, reveal your
            compatibility, and navigate your relationship with clarity.
          </p>

          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/auth">
              <Button size="lg" className="text-lg">
                Start Your Journey
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="grid md:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-rose-100 to-rose-200 rounded-2xl flex items-center justify-center mb-4">
              <Heart className="w-6 h-6 text-rose-600" />
            </div>
            <h3 className="font-heading text-2xl font-semibold mb-3">Blind Swipe Discovery</h3>
            <p className="text-gray-600 leading-relaxed">
              Answer honestly without influence. See each other's values only after both complete the deck.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-heading text-2xl font-semibold mb-3">Compatibility Map</h3>
            <p className="text-gray-600 leading-relaxed">
              Visualize your North Stars (shared values) and Terrain (differences to navigate together).
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-pink-100 to-pink-200 rounded-2xl flex items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6 text-pink-600" />
            </div>
            <h3 className="font-heading text-2xl font-semibold mb-3">Compass Points</h3>
            <p className="text-gray-600 leading-relaxed">
              Get personalized conversation prompts for areas where you differ, turning gaps into growth.
            </p>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-gradient-to-br from-rose-500 via-pink-500 to-purple-500 rounded-3xl p-12 text-center shadow-2xl"
        >
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Navigate Together?
          </h2>
          <p className="text-white/90 text-lg mb-8">
            Create your couple account and start exploring values that matter.
          </p>
          <Link to="/auth">
            <Button size="lg" variant="secondary" className="text-lg">
              Create Your Compass
            </Button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
