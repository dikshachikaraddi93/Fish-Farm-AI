import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Home, Users, Plus, Eye, Brain } from "lucide-react";
import api, { adminAPI, farmerAPI } from "@/lib/api";

const Admin = () => {
  const [farms, setFarms] = useState([]);
  const [users, setUsers] = useState([]);
  const [fishData, setFishData] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const { toast } = useToast();

  const [farmForm, setFarmForm] = useState({ name: "", location: "", numberOfPonds: "" });
  const [userForm, setUserForm] = useState({
    farmId: "",
    username: "",
    name: "",
    email: "",
    startDate: "",
    endDate: ""
  });

  useEffect(() => {
    loadFarms();
  }, []);

  const loadFarms = async () => {
    try {
      const farms = await adminAPI.getFarms();
      setFarms(farms);
    } catch (error) {
      console.error('Error loading farms:', error);
    }
  };

  const loadUsers = async (farmId: string) => {
    try {
      const users = await adminAPI.getUsers(farmId);
      setUsers(users);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const loadFishData = async (userId: string) => {
    try {
      const fishData = await farmerAPI.getFishData(userId);
      setFishData(fishData);
    } catch (error) {
      console.error('Error loading fish data:', error);
    }
  };

  const createFarm = async () => {
    try {
      await adminAPI.createFarm({
        name: farmForm.name,
        location: farmForm.location,
        numberOfPonds: parseInt(farmForm.numberOfPonds),
        ponds: []
      });
      toast({ title: "Farm created successfully" });
      setFarmForm({ name: "", location: "", numberOfPonds: "" });
      loadFarms();
    } catch (error: any) {
      toast({ title: "Error", description: error.response?.data?.message, variant: "destructive" });
    }
  };

  const registerUser = async () => {
    try {
      await adminAPI.registerUser(userForm);
      toast({ title: "User registered successfully" });
      setUserForm({ farmId: "", username: "", name: "", email: "", startDate: "", endDate: "" });
      if (selectedFarm) loadUsers(selectedFarm);
    } catch (error: any) {
      toast({ title: "Error", description: error.response?.data?.message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Fish Farm Admin Panel</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Create Farm */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Home className="h-5 w-5" />
                Create Farm
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Farm Name</Label>
                <Input
                  value={farmForm.name}
                  onChange={(e) => setFarmForm({...farmForm, name: e.target.value})}
                  placeholder="Enter farm name"
                />
              </div>
              <div>
                <Label>Location</Label>
                <Input
                  value={farmForm.location}
                  onChange={(e) => setFarmForm({...farmForm, location: e.target.value})}
                  placeholder="Enter location"
                />
              </div>
              <div>
                <Label>Number of Ponds</Label>
                <Input
                  type="number"
                  value={farmForm.numberOfPonds}
                  onChange={(e) => setFarmForm({...farmForm, numberOfPonds: e.target.value})}
                  placeholder="Enter number of ponds"
                />
              </div>
              <Button onClick={createFarm} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Create Farm
              </Button>
            </CardContent>
          </Card>

          {/* Register User */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Register User
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Farm</Label>
                <Select value={userForm.farmId} onValueChange={(value) => setUserForm({...userForm, farmId: value})}>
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
                <Label>Username</Label>
                <Input
                  value={userForm.username}
                  onChange={(e) => setUserForm({...userForm, username: e.target.value})}
                  placeholder="Enter username"
                />
              </div>
              <div>
                <Label>Full Name</Label>
                <Input
                  value={userForm.name}
                  onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  value={userForm.email}
                  onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                  placeholder="Enter email"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Start Date</Label>
                  <Input
                    type="date"
                    value={userForm.startDate}
                    onChange={(e) => setUserForm({...userForm, startDate: e.target.value})}
                  />
                </div>
                <div>
                  <Label>End Date</Label>
                  <Input
                    type="date"
                    value={userForm.endDate}
                    onChange={(e) => setUserForm({...userForm, endDate: e.target.value})}
                  />
                </div>
              </div>
              <Button onClick={registerUser} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Register User
              </Button>
            </CardContent>
          </Card>

          {/* View Data */}
          {/* <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                View User Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Select Farm</Label>
                <Select value={selectedFarm} onValueChange={(value) => {
                  setSelectedFarm(value);
                  loadUsers(value);
                  setSelectedUser("");
                  setFishData([]);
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
                <Label>Select User</Label>
                <Select value={selectedUser} onValueChange={(value) => {
                  setSelectedUser(value);
                  loadFishData(value);
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select user" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user: any) => (
                      <SelectItem key={user._id} value={user._id}>{user.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card> */}
        </div>

        {/* Farms List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Farms ({farms.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {farms.map((farm: any) => (
                  <div key={farm._id} className="p-3 border rounded-lg">
                    <h3 className="font-medium">{farm.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Location: {farm.location} • Ponds: {farm.numberOfPonds}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Created: {new Date(farm.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Fish Growth Data */}
          {fishData.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Fish Growth Records ({fishData.length})</CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => {
                        const selectedUsr = users.find((usr: any) => usr._id === selectedUser);
                        window.open(`/data-view?employeeId=${selectedUser}&employeeName=${selectedUsr?.name}`, '_blank');
                      }}
                      className="gap-2"
                      variant="outline"
                    >
                      <Eye className="h-4 w-4" />
                      View Charts
                    </Button>
                    <Button 
                      onClick={() => {
                        const selectedUsr = users.find((usr: any) => usr._id === selectedUser);
                        window.open(`/ml-analysis?employeeId=${selectedUser}&employeeName=${selectedUsr?.name}`, '_blank');
                      }}
                      className="gap-2"
                    >
                      <Brain className="h-4 w-4" />
                      ML Analysis
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {fishData.map((record: any) => (
                    <div key={record._id} className="p-3 border rounded-lg">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                      
                     
                        <div>Temperature: {record.temperature}°C</div>
                        <div>DO: {record.dissolvedOxygen} mg/L</div>
                        <div>pH: {record.ph}</div>
                        <div>Ammonia: {record.ammonia} mg/L</div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(record.recordDate).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;