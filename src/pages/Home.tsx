
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Shield, ArrowRight } from 'lucide-react';

const Home: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-corporate-blue-light to-corporate-blue">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center">
          <div className="text-white text-2xl font-bold mr-1">BankPlus</div>
          <div className="text-sm bg-white text-corporate-blue px-1 rounded">Secure</div>
        </div>
        <div>
          <Link to="/login">
            <Button variant="outline" className="text-corporate-blue hover:bg-corporate-blue hover:text-white ">
              Login
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 container mx-auto px-4 py-12 flex flex-col md:flex-row items-center justify-between">
        <div className="md:w-1/2 mb-8 md:mb-0 text-white">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Advanced User Management & Security System
          </h1>
          <p className="text-xl mb-8 opacity-90">
            Implement robust maker-checker workflows with comprehensive audit trails for your banking operations.
          </p>
          <Link to="/login">
            <Button size="lg" className="bg-white text-corporate-blue hover:bg-gray-100">
              Get Started <ArrowRight className="ml-2" size={18} />
            </Button>
          </Link>
        </div>
        
        <div className="md:w-1/2 flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-white opacity-10 blur-2xl rounded-full"></div>
            <Shield className="w-64 h-64 text-white relative z-10" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-corporate-blue">Key Features</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4 text-corporate-blue">Maker-Checker Workflow</h3>
              <p className="text-gray-600">
                Ensure data integrity with our dual control system. Changes proposed by makers must be approved by checkers.
              </p>
            </Card>
            
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4 text-corporate-blue">Comprehensive Audit Trail</h3>
              <p className="text-gray-600">
                Every action is logged with detailed information including user, time, IP address, and browser details.
              </p>
            </Card>
            
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4 text-corporate-blue">User Profile Management</h3>
              <p className="text-gray-600">
                Create and manage user profiles with specific permissions and access controls.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-corporate-blue-dark text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2025 BankPlus Secure Access System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
