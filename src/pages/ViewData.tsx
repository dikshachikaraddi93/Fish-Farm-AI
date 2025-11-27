import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useToast } from "@/hooks/use-toast";
import { Eye, Users, MapPin, Waves } from "lucide-react";
import api from "@/lib/api";
import jsPDF from 'jspdf';

const ViewData = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [fishData, setFishData] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadAllUsers();
  }, []);

  const loadAllUsers = async () => {
    try {
      const response = await api.get('/admin/farm-users');
      setUsers(response.data);
    } catch (error: any) {
      console.error('Error loading users:', error.response?.data?.message || error.message);
      toast({ title: "Error", description: "Failed to load users", variant: "destructive" });
    }
  };

  const loadUserData = async (userId: string) => {
    try {
      const response = await api.get(`/admin/farm-users/${userId}`);
      setFishData(response.data.fishData || []);
      setSelectedUser(prev => ({ ...(prev || {}), mlAnalysis: response.data.mlAnalysis }));
    } catch (error: any) {
      console.error('Error loading fish data:', error.response?.data?.message || error.message);
      toast({ title: "Error", description: "Failed to load fish data", variant: "destructive" });
    }
  };

  // Helper: evaluate parameter ranges and return issues/diseases with recommendations
// Helper: evaluate parameter ranges and return issues/diseases with recommendations
const assessParameters = (record: any) => {
    // Defines the structure for an issue/recommendation object
    const issues: Array<{ id: string; name: string; recommendation: string; source: string }> = [];
    if (!record) return issues;

    // Standardizing inputs, defaulting to 0 if null/undefined
    const ph = Number(record.ph ?? 0);
    // Use the maximum reported temperature as the most stressful
    const temp = Math.max(Number(record.morningTemp ?? 0), Number(record.afternoonTemp ?? 0)); 
    const doVal = Number(record.dissolvedOxygen ?? 0);
    const nh3 = Number(record.ammonia ?? record.nh3 ?? 0);
    const nitrate = Number(record.nitrate ?? record.no3 ?? 0);

    // --- 1. Ammonia (NH3) ranges (mg/L) ---
    // Note: The toxicity of NH3 is highly dependent on pH and temperature. 
    // These ranges assume neutral to slightly alkaline pH and average temperatures.
    if (nh3 <= 0.0) {
        // Ideal
    } else if (nh3 > 0.0 && nh3 <= 0.05) {
        issues.push({ id: 'nh3_mild', name: 'Early Gill Irritation / Mild NH₃ Stress', recommendation: 'Monitor feeding and behavior; avoid overfeeding. Check biofilter.', source: 'ammonia' });
    } else if (nh3 > 0.05 && nh3 <= 0.10) { // Added 0.1 increment step
        issues.push({ id: 'nh3_subacute', name: 'Sub-Acute Ammonia Toxicity (Increased Fin Rot risk)', recommendation: 'Reduce feed by 25%, increase aeration, and monitor pH.', source: 'ammonia' });
    } else if (nh3 > 0.10 && nh3 <= 0.20) {
        issues.push({ id: 'nh3_moderate', name: 'Moderate Ammonia Toxicity (Fin Rot / Columnaris risk)', recommendation: 'Reduce feeding, perform 25% partial water exchange and consider biofilters.', source: 'ammonia' });
    } else if (nh3 > 0.20 && nh3 <= 0.50) {
        issues.push({ id: 'nh3_high', name: 'High Ammonia Toxicity (Gill Damage / Ammonia Burn)', recommendation: 'Immediate 50% water exchange, stop feeding, add ammonia adsorbents (zeolite) and beneficial bacteria.', source: 'ammonia' });
    } else if (nh3 > 0.50 && nh3 <= 1.0) {
        issues.push({ id: 'nh3_very_dangerous', name: 'Very Dangerous Ammonia Levels (Behavioral stress)', recommendation: 'Emergency measures: flush pond, emergency aeration, seek veterinary assistance.', source: 'ammonia' });
    } else if (nh3 > 1.0 && nh3 <= 5.0) { // Extended deadly range
        issues.push({ id: 'nh3_deadly', name: 'Deadly Ammonia Level (Acute mortality risk)', recommendation: 'Mass fish kill risk — immediate full-scale emergency response required. Use detoxification agents.', source: 'ammonia' });
    } else if (nh3 > 5.0) { // Up to 100 for theoretical completeness
        issues.push({ id: 'nh3_extreme', name: 'Extreme Ammonia Overload', recommendation: 'Total system failure. Immediate complete water change and disinfection required.', source: 'ammonia' });
    }

    // --- 2. Nitrate (NO3-) ranges (mg/L) ---
    if (!Number.isNaN(nitrate) && nitrate > 0) {
        if (nitrate <= 10.0) {
            // Ideal to safe
        } else if (nitrate > 10.0 && nitrate <= 20.0) {
            issues.push({ id: 'no3_mild', name: 'Elevated Nitrate (Mild Stress)', recommendation: 'Increase water exchange and monitor growth, consider reducing feed.', source: 'nitrate' });
        } else if (nitrate > 20.0 && nitrate <= 40.0) {
            issues.push({ id: 'no3_moderate', name: 'Moderate Nitrate (Dropsy / Fin Rot risk)', recommendation: 'Partial water exchange; check water source and filtration.', source: 'nitrate' });
        } else if (nitrate > 40.0 && nitrate <= 80.0) {
            issues.push({ id: 'no3_high', name: 'High Nitrate (Swim Bladder / Chronic Stress risk)', recommendation: 'Significant water replacement and improved biofiltration required.', source: 'nitrate' });
        } else if (nitrate > 80.0 && nitrate <= 100.0) {
            issues.push({ id: 'no3_danger', name: 'Dangerous Nitrate Levels', recommendation: 'Immediate corrective actions: major water replacement and filtration overhaul.', source: 'nitrate' });
        } else if (nitrate > 100.0) {
            issues.push({ id: 'no3_extreme', name: 'Extreme Nitrate (Long-term organ damage)', recommendation: 'Requires continuous denitrification and massive water replacement cycles.', source: 'nitrate' });
        }
    }

    // --- 3. Temperature (Temp) ranges (°C) ---
    if (temp > 0) {
        if (temp < 12.0) {
            issues.push({ id: 'temp_very_cold', name: 'Severe Cold Stress (Metabolic Shutdown)', recommendation: 'High mortality risk; consider heating and protection from cold. Stop feeding.', source: 'temperature' });
        } else if (temp >= 12.0 && temp < 15.0) {
            issues.push({ id: 'temp_cold_severe', name: 'Severe Cold - Lethargy / Disease Susceptibility', recommendation: 'Minimal handling. Reduce feeding drastically.', source: 'temperature' });
        } else if (temp >= 15.0 && temp < 20.0) {
             // 15.0-18.0 is covered by original code, grouping it for simpler logic while keeping core ideas
            issues.push({ id: 'temp_cold', name: 'Cold Stress (Ich / Fin Rot risk)', recommendation: 'Slow metabolism and reduced feeding; monitor for infections.', source: 'temperature' });
        } else if (temp >= 20.0 && temp < 24.0) {
            // Sub-optimal cool range for growth
        } else if (temp >= 24.0 && temp < 28.0) {
            // Optimal range
        } else if (temp >= 28.0 && temp < 30.0) {
            issues.push({ id: 'temp_warm_mild', name: 'Warm - Increased Metabolism (Mild Oxygen risk)', recommendation: 'Increase aeration.', source: 'temperature' });
        } else if (temp >= 30.0 && temp < 32.0) {
            issues.push({ id: 'temp_warm', name: 'Warm Stress (Columnaris / Oxygen shortage risk)', recommendation: 'Increase aeration and avoid overfeeding.', source: 'temperature' });
        } else if (temp >= 32.0 && temp <= 35.0) {
            issues.push({ id: 'temp_high', name: 'High Temperature - Disease Susceptibility', recommendation: 'Provide shading, deeper water and increase aeration.', source: 'temperature' });
        } else if (temp > 35.0 && temp <= 40.0) { // Up to 40
            issues.push({ id: 'temp_critical', name: 'Critical High Temperature (Organ failure risk)', recommendation: 'Immediate action: shading, cold water replacement and veterinary assistance.', source: 'temperature' });
        } else if (temp > 40.0) {
             issues.push({ id: 'temp_extreme', name: 'Extreme Hyperthermia', recommendation: 'Massive mortality expected. Impossible to sustain aquatic life.', source: 'temperature' });
        }
    }

    // --- 4. pH ranges ---
    if (ph > 0) {
        if (ph < 5.5) {
            issues.push({ id: 'ph_very_low', name: 'Severe Acid Stress (Acidosis / Gill damage)', recommendation: 'Correct pH gradually (lime/baking soda additions) and monitor closely.', source: 'pH' });
        } else if (ph >= 5.5 && ph < 6.0) {
            issues.push({ id: 'ph_acid', name: 'Acid Stress (Fin Rot / Fungal risk)', recommendation: 'Gradual pH correction with buffering agents; avoid sudden changes.', source: 'pH' });
        } else if (ph >= 6.0 && ph < 6.5) {
            issues.push({ id: 'ph_mild_low', name: 'Mild Low pH (Reduced growth)', recommendation: 'Monitor growth and consider lime dosing.', source: 'pH' });
        } else if (ph >= 6.5 && ph <= 8.5) {
            // Optimal pH range
        } else if (ph > 8.5 && ph <= 9.0) {
            issues.push({ id: 'ph_high_mild', name: 'Mild High pH (Alkaline stress)', recommendation: 'Increase water exchange and check for excessive algae activity.', source: 'pH' });
        } else if (ph > 9.0 && ph <= 10.0) {
            issues.push({ id: 'ph_high', name: 'High pH (Alkaline stress / Increased ammonia toxicity)', recommendation: 'Increase water exchange and aeration; avoid chemical shock. Check for high alkalinity.', source: 'pH' });
        } else if (ph > 10.0 && ph <= 11.0) { // Up to 11
            issues.push({ id: 'ph_critical', name: 'Critical High pH (Organ failure)', recommendation: 'Immediate corrective action required. Gradual addition of acid buffer.', source: 'pH' });
        } else if (ph > 11.0) {
            issues.push({ id: 'ph_extreme', name: 'Extreme Alkalinity (Tissue damage)', recommendation: 'Mass mortality risk. Emergency water replacement.', source: 'pH' });
        }
    }

    // --- 5. Dissolved Oxygen (DO) ranges (mg/L) ---
    // Note: DO is highly correlated with temp and stocking density.
    if (doVal > 0) {
        if (doVal < 4.0) {
            issues.push({ id: 'do_severe', name: 'Severe Hypoxia', recommendation: 'Emergency aeration and partial water exchange. Expect fish gasping.', source: 'dissolved_oxygen' });
        } else if (doVal >= 4.0 && doVal < 5.0) {
            issues.push({ id: 'do_low', name: 'Low Oxygen Stress', recommendation: 'Turn on aerators/circulators and reduce stocking/feeding.', source: 'dissolved_oxygen' });
        } else if (doVal >= 5.0 && doVal < 6.0) {
            issues.push({ id: 'do_suboptimal', name: 'Suboptimal Oxygen (Reduced growth)', recommendation: 'Monitor aeration closely, especially at dawn and after feeding.', source: 'dissolved_oxygen' });
        }
        // DO > 6.0 is optimal
    }

    // deduplicate by id
    const uniq: Record<string, any> = {};
    for (const it of issues) uniq[it.id] = it;
    return Object.values(uniq);
};
  const drawChart = (ctx: CanvasRenderingContext2D, data: any[], x: number, y: number, width: number, height: number, title: string, dataKey: string, color: string) => {
    // Chart background
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#dee2e6';
    ctx.strokeRect(x, y, width, height);
    
    // Title
    ctx.fillStyle = '#000';
    ctx.font = 'bold 14px Arial';
    ctx.fillText(title, x + 10, y - 10);
    
    if (data.length === 0) return;
    
    // Find min/max values
    const values = data.map(d => d[dataKey] || 0);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const range = maxVal - minVal || 1;
    
    // Draw grid lines
    ctx.strokeStyle = '#e9ecef';
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      const gridY = y + (height * i / 5);
      ctx.beginPath();
      ctx.moveTo(x, gridY);
      ctx.lineTo(x + width, gridY);
      ctx.stroke();
    }
    
    // Draw chart line
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    data.forEach((point, index) => {
      const chartX = x + (width * index / (data.length - 1));
      const chartY = y + height - ((point[dataKey] - minVal) / range * height);
      
      if (index === 0) {
        ctx.moveTo(chartX, chartY);
      } else {
        ctx.lineTo(chartX, chartY);
      }
      
      // Draw data points
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(chartX, chartY, 3, 0, 2 * Math.PI);
      ctx.fill();
    });
    
    ctx.stroke();
    
    // Y-axis labels
    ctx.fillStyle = '#666';
    ctx.font = '10px Arial';
    ctx.fillText(maxVal.toFixed(1), x - 30, y + 5);
    ctx.fillText(minVal.toFixed(1), x - 30, y + height);
  };
  
  const generatePDFReport = async (userData: any, userName: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 842;
    canvas.height = 1190;
    const ctx = canvas.getContext('2d')!;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Header
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(0, 0, canvas.width, 80);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Arial';
    ctx.fillText('FISH FARM AI REPORT', 50, 45);
    
    ctx.fillStyle = '#000000';
    ctx.font = '16px Arial';
    ctx.fillText(`Generated: ${new Date().toLocaleString()}`, 50, 110);
    
    // User Info
    ctx.strokeRect(50, 130, 350, 120);
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(50, 130, 350, 30);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('USER INFO', 60, 150);
    ctx.font = '12px Arial';
    ctx.fillText(`Name: ${userData.farmUser?.name || 'N/A'}`, 60, 175);
    ctx.fillText(`Farm: ${userData.farmUser?.farmId?.name || 'N/A'}`, 60, 195);
    ctx.fillText(`Location: ${userData.farmUser?.farmId?.location || 'N/A'}`, 60, 215);
    
    if (userData.fishData?.length > 0) {
      // ML Analysis Box
      ctx.strokeRect(450, 130, 340, 120);
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(450, 130, 340, 30);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 16px Arial';
      ctx.fillText('ML ANALYSIS', 460, 150);
      ctx.font = '12px Arial';
      if (userData.mlAnalysis) {
        ctx.fillText(`Condition: ${userData.mlAnalysis.condition || 'Unknown'}`, 460, 175);
        ctx.fillText(`pH: ${userData.mlAnalysis.parameters?.ph || 'N/A'}`, 460, 195);
        ctx.fillText(`Temp: ${userData.mlAnalysis.parameters?.temperature || 'N/A'}°C`, 460, 215);
        ctx.fillText(`Disease: ${userData.mlAnalysis.diseases?.[0] || 'None'}`, 460, 235);
      }
      
      // Charts
      const chartData = userData.fishData.slice(0, 10).map((record: any, index: number) => ({
        day: index + 1,
        weight: record.averageWeight || 0,
        temp: record.morningTemp || 0,
        survival: record.survivalRate || 0,
        feed: record.feedAmount || 0
      }));
      
      drawChart(ctx, chartData, 50, 280, 350, 180, 'Weight Growth (g)', 'weight', '#3b82f6');
      drawChart(ctx, chartData, 450, 280, 340, 180, 'Temperature (°C)', 'temp', '#ef4444');
      drawChart(ctx, chartData, 50, 490, 350, 180, 'Survival Rate (%)', 'survival', '#10b981');
      drawChart(ctx, chartData, 450, 490, 340, 180, 'Feed Amount (kg)', 'feed', '#f59e0b');
      
      // Data Table
      ctx.fillStyle = '#000';
      ctx.font = 'bold 14px Arial';
      ctx.fillText('RECENT RECORDS', 50, 700);
      
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(50, 710, 740, 25);
      ctx.strokeRect(50, 710, 740, 25);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 10px Arial';
      ctx.fillText('Date', 60, 725);
      ctx.fillText('Pond', 140, 725);
      ctx.fillText('Count', 200, 725);
      ctx.fillText('Weight', 260, 725);
      ctx.fillText('Temp', 320, 725);
      ctx.fillText('Survival', 380, 725);
      ctx.fillText('Feed', 450, 725);
      ctx.fillText('pH', 510, 725);
      ctx.fillText('DO', 570, 725);
      
      ctx.font = '9px Arial';
      userData.fishData.slice(0, 10).forEach((record: any, index: number) => {
        const rowY = 745 + (index * 20);
        if (index % 2 === 0) {
          ctx.fillStyle = '#f8f9fa';
          ctx.fillRect(50, rowY - 12, 740, 20);
        }
        ctx.strokeRect(50, rowY - 12, 740, 20);
        ctx.fillStyle = '#000';
        ctx.fillText(new Date(record.recordDate).toLocaleDateString(), 60, rowY);
        ctx.fillText(record.pondId || 'N/A', 140, rowY);
        ctx.fillText(String(record.fishCount || 0), 200, rowY);
        ctx.fillText(String(record.averageWeight || 0), 260, rowY);
        ctx.fillText(String(record.morningTemp || 0), 320, rowY);
        ctx.fillText(String(record.survivalRate || 0), 380, rowY);
        ctx.fillText(String(record.feedAmount || 0), 450, rowY);
        ctx.fillText(String(record.ph || 0), 510, rowY);
        ctx.fillText(String(record.dissolvedOxygen || 0), 570, rowY);
      });
    }
    
    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdf = new jsPDF('l', 'pt', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${userName}-report.pdf`);
  };
  
  const downloadUserReport = async (userId: string, userName: string) => {
    if (window.confirm(`Download report for ${userName}?`)) {
      try {
        const response = await api.get(`/admin/farm-users/${userId}`);
        await generatePDFReport(response.data, userName);
        toast({ title: "Success", description: "Report downloaded with ML analysis" });
      } catch (error) {
        toast({ title: "Error", description: "Failed to generate report", variant: "destructive" });
      }
    }
  };

  const viewUserData = async (user: any) => {
    setSelectedUser(user);
    await loadUserData(user._id);
    // after fishData is loaded, compute issues from the latest record and merge into mlAnalysis
    // computation happens in the effect that watches `fishData`
    setShowDialog(true);
  };

  const chartData = fishData.map((record: any, index) => ({
    day: index + 1,
    weight: record.averageWeight,
    fishCount: record.fishCount,
    morningTemp: record.morningTemp,
    afternoonTemp: record.afternoonTemp,
    dissolvedOxygen: record.dissolvedOxygen,
    ph: record.ph,
    date: new Date(record.recordDate).toLocaleDateString()
  }));

  // When fishData changes, if dialog is open and we have a selected user, compute mlAnalysis issues
  useEffect(() => {
    if (!showDialog || !selectedUser) return;
    if (!fishData || fishData.length === 0) return;
    const latest = fishData[0];
    const issues = assessParameters(latest);
    // Determine if latest parameters are within the defined 'optimal' ranges
    const phVal = Number(latest.ph ?? 0);
    const tempVal = Math.max(Number(latest.morningTemp ?? 0), Number(latest.afternoonTemp ?? 0));
    const doVal = Number(latest.dissolvedOxygen ?? 0);
    const nh3Val = Number(latest.ammonia ?? latest.nh3 ?? 0);

    const isOptimal = phVal >= 6.5 && phVal <= 8.5 && tempVal >= 24 && tempVal <= 30 && doVal > 6.0 && nh3Val <= 0.02;

    const mergedAnalysisBase = { ...(selectedUser.mlAnalysis || {}), parameters: { ph: latest.ph, temperature: latest.morningTemp ?? latest.afternoonTemp, dissolved_oxygen: latest.dissolvedOxygen, ammonia: latest.ammonia } };
    let mergedAnalysis: any;
    if (isOptimal) {
      mergedAnalysis = { ...mergedAnalysisBase, condition: 'Good', diseases: [{ id: 'none', name: 'No disease risk', recommendation: 'Parameters are within optimal ranges; no immediate disease risk detected.' }] };
    } else {
      mergedAnalysis = { ...mergedAnalysisBase, diseases: issues, condition: (issues && issues.length > 0) ? 'Poor' : (issues.length === 0 ? 'Fair' : undefined) };
    }
    setSelectedUser(prev => ({ ...(prev || {}), mlAnalysis: mergedAnalysis }));
  }, [fishData, showDialog]);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Farm Users Data</h1>
          <p className="text-muted-foreground">View and manage all farm users and their data</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              All Farm Users ({users.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Farm</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user: any) => (
                    <TableRow key={user._id}>
                      <TableCell className="font-medium">{user.username}</TableCell>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.farmId?.name}</TableCell>
                      <TableCell className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {user.farmId?.location}
                      </TableCell>
                      <TableCell>{new Date(user.startDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => viewUserData(user)}
                            className="gap-1"
                          >
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => downloadUserReport(user._id, user.name)}
                            className="gap-1"
                          >
                            Report
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Waves className="h-5 w-5" />
                {selectedUser?.name} - Fish Growth Data
              </DialogTitle>
              <p className="text-sm text-muted-foreground">
                Farm: {selectedUser?.farmId?.name} | Location: {selectedUser?.farmId?.location}
              </p>
            </DialogHeader>

            {fishData.length > 0 ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">ML Disease Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="p-3 bg-blue-50 rounded">
                          <p className="font-semibold">Fish Condition</p>
                          <p className={`text-lg ${selectedUser?.mlAnalysis?.condition === 'Best' ? 'text-green-600' : selectedUser?.mlAnalysis?.condition === 'Poor' ? 'text-yellow-600' : 'text-red-600'}`}>
                            {selectedUser?.mlAnalysis?.condition || 'Unknown'}
                          </p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded">
                          <p className="font-semibold">Water Parameters</p>
                          <p>pH: {fishData[0]?.ph || 'N/A'}</p>
                          <p>Temp: {fishData[0]?.morningTemp || 'N/A'}°C</p>
                          <p>DO: {fishData[0]?.dissolvedOxygen || 'N/A'} mg/L</p>
                          <p>NH₃: {fishData[0]?.ammonia || 'N/A'} ppm</p>
                        </div>
                        <div className="p-3 bg-red-50 rounded">
                          <p className="font-semibold">Diseases Detected</p>
                          <div className="mt-2 space-y-2">
                            {selectedUser?.mlAnalysis?.diseases && selectedUser.mlAnalysis.diseases.length > 0 ? (
                              selectedUser.mlAnalysis.diseases.map((d: any) => (
                                <div key={d.id}>
                                  <div className="text-sm font-medium">{d.name}</div>
                                  <div className="text-xs text-muted-foreground">{d.recommendation}</div>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm">No diseases detected</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Water Temperature</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="day" />
                          <YAxis />
                          <Tooltip />
                          <Line type="monotone" dataKey="morningTemp" stroke="#ff7300" strokeWidth={2} name="Morning" />
                          <Line type="monotone" dataKey="afternoonTemp" stroke="#ff0000" strokeWidth={2} name="Afternoon" />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">pH & Dissolved Oxygen</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="day" />
                          <YAxis />
                          <Tooltip />
                          <Line type="monotone" dataKey="ph" stroke="#8884d8" strokeWidth={2} name="pH" />
                          <Line type="monotone" dataKey="dissolvedOxygen" stroke="#82ca9d" strokeWidth={2} name="DO (mg/L)" />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Detailed Records ({fishData.length} entries)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Pond</TableHead>
                       
                            <TableHead>Morning Temp</TableHead>
                            <TableHead>Afternoon Temp</TableHead>
                            <TableHead>DO (mg/L)</TableHead>
                            <TableHead>pH</TableHead>
                            <TableHead>Feed (kg)</TableHead>
                            <TableHead>Survival Rate (%)</TableHead>
                       
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {fishData.map((record: any) => (
                            <TableRow key={record._id}>
                              <TableCell>{new Date(record.recordDate).toLocaleDateString()}</TableCell>
                              <TableCell>{record.pondId || 'N/A'}</TableCell>

                          
                              <TableCell>{record.morningTemp}°C</TableCell>
                              <TableCell>{record.afternoonTemp}°C</TableCell>
                              <TableCell>{record.dissolvedOxygen}</TableCell>
                              <TableCell>{record.ph}</TableCell>
                              <TableCell>{record.feedAmount}kg</TableCell>
                              <TableCell>{record.survivalRate}%</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No fish growth data available for this user.</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ViewData;