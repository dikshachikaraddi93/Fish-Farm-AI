import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { farmerAPI } from "@/lib/api";
import { Fish, TrendingUp, Thermometer, Droplet } from "lucide-react";

const DataView = () => {
  const [searchParams] = useSearchParams();
  const employeeId = searchParams.get('employeeId');
  const employeeName = searchParams.get('employeeName');
  const [fishData, setFishData] = useState([]);

  useEffect(() => {
    if (employeeId) {
      loadFishData();
    }
  }, [employeeId]);

  const loadFishData = async () => {
    try {
      const data = await farmerAPI.getFishData(employeeId!);
      setFishData(data);
    } catch (error) {
      console.error('Error loading fish data:', error);
    }
  };

  const chartData = fishData.map((record: any, index) => ({
    day: index + 1,

    temperature: record.temperature,
    dissolvedOxygen: record.dissolvedOxygen,
    ph: record.ph,
    ammonia: record.ammonia,
    date: new Date(record.recordDate).toLocaleDateString()
  }));

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Fish Growth Analytics</h1>
          <p className="text-muted-foreground">Employee: {employeeName}</p>
          <p className="text-sm text-muted-foreground">{fishData.length} records found</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Fish Weight Growth */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Fish Weight Growth
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip labelFormatter={(value) => `Day ${value}`} />
                  <Line type="monotone" dataKey="weight" stroke="#8884d8" strokeWidth={2} name="Weight (g)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Fish Count */}
          <Card>
            
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip labelFormatter={(value) => `Day ${value}`} />
             
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Water Temperature */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Thermometer className="h-5 w-5" />
                Water Temperature
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip labelFormatter={(value) => `Day ${value}`} />
                  <Line type="monotone" dataKey="temperature" stroke="#ff7300" strokeWidth={2} name="Temperature (°C)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Water Quality Parameters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplet className="h-5 w-5" />
                Water Quality
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip labelFormatter={(value) => `Day ${value}`} />
                  <Line type="monotone" dataKey="dissolvedOxygen" stroke="#00ff00" strokeWidth={2} name="DO (mg/L)" />
                  <Line type="monotone" dataKey="ph" stroke="#0088fe" strokeWidth={2} name="pH" />
                  <Line type="monotone" dataKey="ammonia" stroke="#ff0000" strokeWidth={2} name="Ammonia (mg/L)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DataView;