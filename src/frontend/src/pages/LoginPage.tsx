import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { LogIn } from 'lucide-react';

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="space-y-4">
          <img
            src="/assets/generated/app-logo-bh-card-gallery.dim_512x512.png"
            alt="BH Card Gallery Logo"
            className="w-32 h-32 mx-auto"
          />
          <h1 className="text-4xl font-bold tracking-tight">BH Card Gallery</h1>
          <p className="text-lg text-muted-foreground">
            Your digital home for sports card collecting
          </p>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Organize, showcase, and track your collection with a beautiful photo-driven gallery
          </p>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            size="lg"
            className="w-full max-w-xs mx-auto"
          >
            {isLoggingIn ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                Connecting...
              </>
            ) : (
              <>
                <LogIn className="mr-2 h-5 w-5" />
                Sign In
              </>
            )}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Secure authentication powered by Internet Identity
        </p>
      </div>
    </div>
  );
}
