import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { AlertCircle, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

interface WaterQualityParams {
  temperature: string;
  ammonia: string;
  nitrite: string;
  nitrate: string;
  dissolvedOxygen: string;
  ph: string;
  temperatureUnit: 'C' | 'F';
}

interface AnalysisResult {
  status: 'optimal' | 'warning' | 'critical';
  message: string;
  parameters: any;
  potentialDiseases: any[];
  recommendations: string[];
  user?: {
    name: string;
    username?: string;
    email?: string;
  };
  analyzedAt?: string;
}

const WaterQualityAnalysis = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<WaterQualityParams>({
    temperature: '',
    ammonia: '',
    nitrite: '',
    nitrate: '',
    dissolvedOxygen: '',
    ph: '',
    temperatureUnit: 'C',
  });
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/water-quality/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to analyze water quality');
      }

      const data = await response.json();
      setResult(data);
      
      toast({
        title: 'Analysis Complete',
        description: data.message,
        variant: data.status === 'critical' ? 'destructive' : data.status === 'warning' ? 'default' : 'success'
      });
    } catch (error) {
      console.error('Error analyzing water quality:', error);
      toast({
        title: 'Error',
        description: 'Failed to analyze water quality',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'optimal':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'critical':
      case 'high':
      case 'low':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Water Quality Analysis</h1>
        
        <Card className="mb-8">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Enter Water Parameters</CardTitle>
                <CardDescription>
                  Fill in the latest water quality measurements from your fish farm.
                </CardDescription>
              </div>
              {result?.user && (
                <div className="text-sm text-right">
                  <p className="font-medium">Farmer: {result.user.name}</p>
                  {result.analyzedAt && (
                    <p className="text-xs text-muted-foreground">
                      Analyzed: {new Date(result.analyzedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="temperature">Temperature (°{formData.temperatureUnit})</Label>
                  <div className="flex gap-2">
                    <Input
                      id="temperature"
                      name="temperature"
                      type="number"
                      step="0.1"
                      value={formData.temperature}
                      onChange={handleChange}
                      placeholder="e.g. 28"
                      required
                    />
                    <select
                      name="temperatureUnit"
                      value={formData.temperatureUnit}
                      onChange={handleChange}
                      className="border rounded-md px-3 py-2"
                    >
                      <option value="C">°C</option>
                      <option value="F">°F</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ph">pH Level</Label>
                  <Input
                    id="ph"
                    name="ph"
                    type="number"
                    step="0.1"
                    min="0"
                    max="14"
                    value={formData.ph}
                    onChange={handleChange}
                    placeholder="e.g. 7.5"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dissolvedOxygen">Dissolved Oxygen (mg/L)</Label>
                  <Input
                    id="dissolvedOxygen"
                    name="dissolvedOxygen"
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.dissolvedOxygen}
                    onChange={handleChange}
                    placeholder="e.g. 7.5"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ammonia">Ammonia (mg/L)</Label>
                  <Input
                    id="ammonia"
                    name="ammonia"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.ammonia}
                    onChange={handleChange}
                    placeholder="e.g. 0.1"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nitrite">Nitrite (mg/L)</Label>
                  <Input
                    id="nitrite"
                    name="nitrite"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.nitrite}
                    onChange={handleChange}
                    placeholder="e.g. 0.1"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nitrate">Nitrate (mg/L)</Label>
                  <Input
                    id="nitrate"
                    name="nitrate"
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.nitrate}
                    onChange={handleChange}
                    placeholder="e.g. 10"
                    required
                  />
                </div>
              </div>

              <div className="pt-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Analyzing...' : 'Analyze Water Quality'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {result && (
          <div className="space-y-6">
            <Alert variant={result.status === 'optimal' ? 'default' : result.status === 'warning' ? 'warning' : 'destructive'}>
              {getStatusIcon(result.status)}
              <AlertTitle className="ml-2">
                {result.status === 'optimal' ? 'Good News!' : 'Attention Required'}
              </AlertTitle>
              <AlertDescription className="ml-6">
                {result.message}
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle>Parameter Analysis</CardTitle>
                <CardDescription>Detailed analysis of each water parameter</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(result.parameters).map(([key, param]: [string, any]) => (
                    <div key={key} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="font-medium capitalize">
                          {key.split(/(?=[A-Z])/).join(' ')}
                        </div>
                        <div className="flex items-center">
                          <span className="text-muted-foreground mr-2">
                            {param.value} {key === 'temperature' ? `°${formData.temperatureUnit}` : key === 'ph' ? '' : 'mg/L'}
                          </span>
                          {getStatusIcon(param.status)}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{param.message}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {result.potentialDiseases.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Potential Health Concerns</CardTitle>
                  <CardDescription>Based on your water parameters, these issues may affect your fish</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {result.potentialDiseases.map((disease, index) => (
                      <Alert key={index} variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle className="ml-2">{disease.name}</AlertTitle>
                        <AlertDescription className="ml-6">
                          <p className="font-medium">Cause:</p>
                          <p className="mb-2">{disease.cause}</p>
                          
                          <p className="font-medium">Symptoms:</p>
                          <ul className="list-disc pl-5 mb-2">
                            {disease.symptoms.map((symptom: string, i: number) => (
                              <li key={i}>{symptom}</li>
                            ))}
                          </ul>
                          
                          <p className="font-medium">Treatment:</p>
                          <p className="mb-2">{disease.treatment}</p>
                          
                          <p className="font-medium">Prevention:</p>
                          <p>{disease.prevention}</p>
                        </AlertDescription>
                      </Alert>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Recommendations</CardTitle>
                <CardDescription>Suggested actions to improve water quality</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 list-disc pl-5">
                  {result.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm">
                      {rec}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default WaterQualityAnalysis;
