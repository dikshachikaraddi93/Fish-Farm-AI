import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Fish, Save } from "lucide-react";
import api, { farmerAPI } from "@/lib/api";

const Farmer = () => {
  const [farms, setFarms] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const { toast } = useToast();

  const [fishForm, setFishForm] = useState({
    pondId: "",
    fishCount: "",
    averageWeight: "",
    sampleSize: "",
    survivalRate: "",
    mortalityCount: "",
    feedAmount: "",
    feedBrand: "",
    proteinPercentage: "",
    feedingTimes: "",
    morningTemp: "",
    afternoonTemp: "",
    dissolvedOxygen: "",
    ph: "",
    ammonia: "",
    nitrite: "",
    nitrate: "",
    transparency: "",
    salinity: "",
    airTemp: "",
    rainfall: "",
    sunshine: "",
    notes: ""
  });

  useEffect(() => {
    loadFarms();
  }, []);

  const loadFarms = async () => {
    try {
      const response = await api.get('/admin/farms');
      setFarms(response.data);
    } catch (error) {
      console.error('Error loading farms:', error);
    }
  };

  const loadUsers = async (farmId: string) => {
    try {
      const response = await api.get(`/admin/users/${farmId}`);
      setUsers(response.data);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const saveFishData = async () => {
    if (!selectedUser) {
      toast({ title: "Please select a user", variant: "destructive" });
      return;
    }

    try {
      const formData = {
        userId: selectedUser,
        pondId: fishForm.pondId,
        fishCount: parseInt(fishForm.fishCount) || 0,
        averageWeight: parseFloat(fishForm.averageWeight) || 0,
        sampleSize: parseInt(fishForm.sampleSize) || 0,
        survivalRate: parseFloat(fishForm.survivalRate) || 0,
        mortalityCount: parseInt(fishForm.mortalityCount) || 0,
        feedAmount: parseFloat(fishForm.feedAmount) || 0,
        feedBrand: fishForm.feedBrand,
        proteinPercentage: parseFloat(fishForm.proteinPercentage) || 0,
        feedingTimes: parseInt(fishForm.feedingTimes) || 0,
        morningTemp: parseFloat(fishForm.morningTemp) || 0,
        afternoonTemp: parseFloat(fishForm.afternoonTemp) || 0,
        dissolvedOxygen: parseFloat(fishForm.dissolvedOxygen) || 0,
        ph: parseFloat(fishForm.ph) || 0,
        ammonia: parseFloat(fishForm.ammonia) || 0,
        nitrite: parseFloat(fishForm.nitrite) || 0,
        nitrate: parseFloat(fishForm.nitrate) || 0,
        transparency: parseFloat(fishForm.transparency) || 0,
        salinity: parseFloat(fishForm.salinity) || 0,
        airTemp: parseFloat(fishForm.airTemp) || 0,
        rainfall: parseFloat(fishForm.rainfall) || 0,
        sunshine: parseFloat(fishForm.sunshine) || 0,
        notes: fishForm.notes
      };

      await farmerAPI.saveFishData(formData);
      toast({ title: "Fish data saved successfully" });
      
      // Reset form
      setFishForm({
        pondId: "", fishCount: "", averageWeight: "", sampleSize: "", survivalRate: "",
        mortalityCount: "", feedAmount: "", feedBrand: "", proteinPercentage: "", feedingTimes: "",
        morningTemp: "", afternoonTemp: "", dissolvedOxygen: "", ph: "", ammonia: "",
        nitrite: "", nitrate: "", transparency: "", salinity: "", airTemp: "", rainfall: "",
        sunshine: "", notes: ""
      });
    } catch (error: any) {
      toast({ title: "Error", description: error.response?.data?.message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Fish Farm Data Entry</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Selection Panel */}
          <Card>
            <CardHeader>
              <CardTitle>Select Farm & User</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Farm</Label>
                <Select value={selectedFarm} onValueChange={(value) => {
                  setSelectedFarm(value);
                  loadUsers(value);
                  setSelectedUser("");
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select farm" />
                  </SelectTrigger>
                  <SelectContent>
                    {farms.map((farm: any) => (
                      <SelectItem key={farm._id} value={farm._id}>{farm.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>User/Farmer</Label>
                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select user" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user: any) => (
                      <SelectItem key={user._id} value={user._id}>
                        {user.name} ({user.username})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Fish Data Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Fish className="h-5 w-5" />
                Fish Growth Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Fish Data */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Pond ID</Label>
                  <Input
                    value={fishForm.pondId}
                    onChange={(e) => setFishForm({...fishForm, pondId: e.target.value})}
                    placeholder="Pond identifier"
                  />
                </div>
               
                <div>
                 
                
                </div>
              </div>

              {/* Sampling Data */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               
                <div>
                 
                </div>
               
              </div>

              {/* Feeding Data */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label>Feed Amount (kg)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={fishForm.feedAmount}
                    onChange={(e) => setFishForm({...fishForm, feedAmount: e.target.value})}
                    placeholder="Daily feed"
                  />
                </div>
            
                <div>
                  <Label>Feeding Times</Label>
                  <Input
                    type="number"
                    value={fishForm.feedingTimes}
                    onChange={(e) => setFishForm({...fishForm, feedingTimes: e.target.value})}
                    placeholder="Times per day"
                  />
                </div>
              </div>

              {/* Water Quality */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label>Morning Temp (°C)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={fishForm.morningTemp}
                    onChange={(e) => setFishForm({...fishForm, morningTemp: e.target.value})}
                    placeholder="Morning temperature"
                  />
                </div>
                <div>
                  <Label>Afternoon Temp (°C)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={fishForm.afternoonTemp}
                    onChange={(e) => setFishForm({...fishForm, afternoonTemp: e.target.value})}
                    placeholder="Afternoon temperature"
                  />
                </div>
                <div>
                  <Label>DO (mg/L)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={fishForm.dissolvedOxygen}
                    onChange={(e) => setFishForm({...fishForm, dissolvedOxygen: e.target.value})}
                    placeholder="Dissolved oxygen"
                  />
                </div>
                <div>
                  <Label>pH</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={fishForm.ph}
                    onChange={(e) => setFishForm({...fishForm, ph: e.target.value})}
                    placeholder="pH level"
                  />
                </div>
              </div>

              {/* Chemical Parameters */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label>Ammonia (mg/L)</Label>
                  <Input
                    type="number"
                    step="0.001"
                    value={fishForm.ammonia}
                    onChange={(e) => setFishForm({...fishForm, ammonia: e.target.value})}
                    placeholder="NH3 level"
                  />
                  <Label>Nitrate (mg/L)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={fishForm.nitrate}
                    onChange={(e) => setFishForm({...fishForm, nitrate: e.target.value})}
                    placeholder="NO3 level"
                  />
                </div>
               
             
                
                
               
              </div>

              {/* Environmental Data */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                
               
              </div>

              <div>
                <Label>Notes</Label>
                <Textarea
                  value={fishForm.notes}
                  onChange={(e) => setFishForm({...fishForm, notes: e.target.value})}
                  placeholder="Additional observations, fish behavior, water color, etc."
                  rows={3}
                />
              </div>

              <Button onClick={saveFishData} className="w-full" disabled={!selectedUser || !fishForm.pondId}>
                <Save className="h-4 w-4 mr-2" />
                Save Pond Data
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Farmer;