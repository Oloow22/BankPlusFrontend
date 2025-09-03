
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Loader2, ArrowLeft } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { LoginRequest } from '@/types';
import { loginUser } from '@/services/api';
import { useNavigate } from 'react-router-dom';


const Login: React.FC = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>();
  
  // const onSubmit = async (data: LoginRequest) => {
  //   try {
  //     setError(null);
  //     await login(data.username, data.password);
  //   } catch (err) {
  //     setError(err instanceof Error ? err.message : 'Login failed');
  //   }
  // };

  const onSubmit = async (data: LoginRequest) => {
    try {
      setError(null);
      await login(data.username, data.password);
      navigate('/dashboard'); 
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-corporate-blue-light to-corporate-blue flex flex-col items-center justify-center p-4">
      <Link to="/" className="absolute top-4 left-4 text-white flex items-center hover:underline">
        <ArrowLeft size={18} className="mr-1" />
        Back to Home
      </Link>
      
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-white rounded-full mb-4">
            <Shield className="h-12 w-12 text-corporate-blue" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">BankPlus Secure</h1>
          <p className="text-white/80">Enter your credentials to access the system</p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Please enter your username and password
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input 
                  id="username" 
                  {...register('username', { required: 'Username is required' })} 
                  placeholder="Enter your username"
                  autoComplete="username"
                  className={errors.username ? 'border-red-500' : ''}
                />
                {errors.username && (
                  <p className="text-sm text-red-500">{errors.username.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  {...register('password', { required: 'Password is required' })} 
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className={errors.password ? 'border-red-500' : ''}
                />
                {errors.password && (
                  <p className="text-sm text-red-500">{errors.password.message}</p>
                )}
              </div>
              
              {error && (
                <div className="bg-red-50 text-red-500 p-3 rounded-md text-sm">
                  {error}
                </div>
              )}
              
              <Button 
                type="submit" 
                className="w-full bg-corporate-blue hover:bg-corporate-blue-dark" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  'Login'
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex justify-between text-sm text-muted-foreground">
            <p>Don't have an account? Contact your admin.</p>
          </CardFooter>
        </Card>
        
        <div className="mt-8 text-center text-white/70 text-sm">
          <p>Hint: Try username/password: admin/password, maker/password, or checker/password</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
