import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Icon from '../../../components/AppIcon';

const LoginForm = ({ 
  isLoading, 
  rememberMe, 
  onRememberMeChange, 
  onForgotPassword 
}) => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm();

  const onSubmit = async (data) => {
    setLoginError('');
    
    try {
      console.log('Login attempt:', { email: data.email, rememberMe });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock authentication check
      if (data.email === 'demo@example.com' && data.password === 'password') {
        // Mock successful authentication
        const mockToken = `mock_jwt_token_${Date.now()}`;
        const mockUser = {
          id: 'user_123',
          name: 'Demo User',
          email: data.email,
          avatar: null,
          provider: 'email'
        };

        // Store authentication data
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('auth_token', mockToken);
        storage.setItem('user_data', JSON.stringify(mockUser));
        
        // Redirect to dashboard
        navigate('/dashboard');
      } else {
        setLoginError('Invalid email or password. Try demo@example.com / password');
      }
    } catch (error) {
      console.error('Login failed:', error);
      setLoginError('Login failed. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Email Field */}
      <Input
        label="Email Address"
        type="email"
        placeholder="Enter your email"
        required
        error={errors?.email?.message}
        {...register('email', {
          required: 'Email is required',
          pattern: {
            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
            message: 'Invalid email address'
          }
        })}
      />

      {/* Password Field */}
      <div className="relative">
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Enter your password"
          required
          error={errors?.password?.message}
          {...register('password', {
            required: 'Password is required',
            minLength: {
              value: 6,
              message: 'Password must be at least 6 characters'
            }
          })}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-9 text-muted-foreground hover:text-foreground"
        >
          <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={16} />
        </button>
      </div>

      {/* Remember Me & Forgot Password */}
      <div className="flex items-center justify-between">
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => onRememberMeChange(e.target.checked)}
            className="h-4 w-4 rounded border border-input bg-background text-primary focus:ring-2 focus:ring-ring focus:ring-offset-2"
          />
          <span className="text-sm text-muted-foreground">
            Remember me
          </span>
        </label>

        <button
          type="button"
          onClick={onForgotPassword}
          className="text-sm text-primary hover:text-primary/80"
        >
          Forgot password?
        </button>
      </div>

      {/* Error Message */}
      {loginError && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
          <p className="text-sm text-destructive">{loginError}</p>
        </div>
      )}

      {/* Submit Button */}
      <Button
        type="submit"
        fullWidth
        loading={isSubmitting || isLoading}
        className="h-12"
      >
        Sign In
      </Button>

      {/* Demo Credentials */}
      <div className="p-3 bg-muted rounded-md">
        <p className="text-xs text-muted-foreground text-center">
          Demo: demo@example.com / password
        </p>
      </div>
    </form>
  );
};

export default LoginForm;