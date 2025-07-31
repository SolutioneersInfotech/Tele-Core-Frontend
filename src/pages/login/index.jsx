import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Icon from '../../components/AppIcon';


import SocialLoginButton from './components/SocialLoginButton';
import LoginForm from './components/LoginForm';

const Login = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSocialLogin = async (provider) => {
    setIsLoading(true);
    try {
      // Mock social login - replace with actual implementation
      console.log(`Attempting ${provider} login...`);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful authentication
      const mockToken = `mock_jwt_token_${provider}_${Date.now()}`;
      const mockUser = {
        id: `user_${Date.now()}`,
        name: `Test User (${provider})`,
        email: `test@${provider.toLowerCase()}.com`,
        avatar: null,
        provider: provider
      };

      // Store authentication data
      localStorage.setItem('auth_token', mockToken);
      localStorage.setItem('user_data', JSON.stringify(mockUser));
      
      // Redirect to dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error(`${provider} login failed:`, error);
      // Handle error - show notification in real implementation
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    // Navigate to forgot password flow (implement as needed)
    console.log('Forgot password clicked');
  };

  return (
    <>
      <Helmet>
        <title>Login - AI TeleCaller Pro</title>
        <meta name="description" content="Secure login to AI TeleCaller Pro platform" />
      </Helmet>

      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo and Branding */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center w-16 h-16 bg-primary rounded-xl mx-auto mb-4">
              <Icon name="Phone" size={32} color="white" />
            </div>
            <h1 className="text-2xl font-semibold text-foreground mb-2">
              AI TeleCaller Pro
            </h1>
            <p className="text-muted-foreground">
              Sign in to your account
            </p>
          </div>

          {/* Main Login Card */}
          <div className="bg-card border border-border rounded-lg shadow-card p-6">
            {/* Login Form */}
            <LoginForm 
              isLoading={isLoading}
              rememberMe={rememberMe}
              onRememberMeChange={setRememberMe}
              onForgotPassword={handleForgotPassword}
            />

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-card text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>

            {/* Social Login Section */}
            <div className="space-y-3">
              <SocialLoginButton
                provider="Google"
                icon="Chrome"
                onClick={() => handleSocialLogin('Google')}
                disabled={isLoading}
                className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
              />
              
              <SocialLoginButton
                provider="Facebook"
                icon="Facebook"
                onClick={() => handleSocialLogin('Facebook')}
                disabled={isLoading}
                className="bg-[#1877F2] hover:bg-[#166FE5] text-white"
              />
              
              <SocialLoginButton
                provider="LinkedIn"
                icon="Linkedin"
                onClick={() => handleSocialLogin('LinkedIn')}
                disabled={isLoading}
                className="bg-[#0A66C2] hover:bg-[#094F8F] text-white"
              />
            </div>

            {/* Sign Up Link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{' '}
                <button
                  onClick={() => console.log('Navigate to sign up')}
                  className="text-primary hover:text-primary/80 font-medium"
                >
                  Sign up
                </button>
              </p>
            </div>
          </div>

          {/* Security Notice */}
          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">
              Protected by enterprise-grade security
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;