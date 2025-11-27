import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Phone, 
  Eye, 
  ShoppingCart, 
  Fish, 
  Waves,
  Upload,
  X,
  CreditCard,
  Smartphone,
  Building,
  Wallet,
  ArrowLeft,
  LogOut
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MarketListing {
  _id: string;
  sellerId: {
    _id: string;
    email: string;
  };
  type: 'pond' | 'fish';
  title: string;
  description: string;
  price: number;
  location: string;
  contactNumber: string;
  images: string[];
  pondDetails?: {
    area: number;
    depth: number;
    pondType: string;
    waterSource: string;
    age: number;
  };
  fishDetails?: {
    species: string;
    quantity: number;
    averageWeight: number;
    age: number;
    healthStatus: string;
    feedType: string;
  };
  status: string;
  views: number;
  createdAt: string;
}

interface PaymentData {
  orderId: string;
  amount: number;
  currency: string;
  description: string;
  buyerEmail: string;
  paymentMethods: string[];
  merchantInfo: {
    name: string;
    logo: string;
  };
}

interface Order {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: MarketListing;
  amount: number;
  paymentStatus: string;
  paymentMethod: string;
  transactionId: string;
  buyerDetails: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  orderStatus: string;
  createdAt: string;
}

const Market = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [listings, setListings] = useState<MarketListing[]>([]);
  const [filteredListings, setFilteredListings] = useState<MarketListing[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showCreateListing, setShowCreateListing] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedListing, setSelectedListing] = useState<MarketListing | null>(null);
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [activeTab, setActiveTab] = useState("browse");

  // Create listing form state
  const [newListing, setNewListing] = useState({
    type: 'pond' as 'pond' | 'fish',
    title: '',
    description: '',
    price: '',
    location: '',
    contactNumber: '',
    images: [] as File[],
    pondDetails: {
      area: '',
      depth: '',
      pondType: '',
      waterSource: '',
      age: ''
    },
    fishDetails: {
      species: '',
      quantity: '',
      averageWeight: '',
      age: '',
      healthStatus: '',
      feedType: ''
    }
  });

  // Buyer details for purchase
  const [buyerDetails, setBuyerDetails] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');

  useEffect(() => {
    const user = localStorage.getItem("aqua_user");
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchListings();
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [navigate, activeTab]);

  useEffect(() => {
    filterListings();
  }, [listings, searchTerm, filterType]);

  const fetchListings = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/market/listings');
      const data = await response.json();
      setListings(data.listings || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch listings",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/market/orders');
      const data = await response.json();
      setOrders(data || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch orders",
        variant: "destructive"
      });
    }
  };

  const filterListings = () => {
    let filtered = listings;
    
    if (filterType !== 'all') {
      filtered = filtered.filter(listing => listing.type === filterType);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(listing => 
        listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredListings(filtered);
  };

  const handleCreateListing = async () => {
    try {
      const token = JSON.parse(localStorage.getItem("aqua_user") || '{}').token;
      const formData = new FormData();
      
      formData.append('type', newListing.type);
      formData.append('title', newListing.title);
      formData.append('description', newListing.description);
      formData.append('price', newListing.price);
      formData.append('location', newListing.location);
      formData.append('contactNumber', newListing.contactNumber);
      
      if (newListing.type === 'pond') {
        formData.append('pondDetails', JSON.stringify(newListing.pondDetails));
      } else {
        formData.append('fishDetails', JSON.stringify(newListing.fishDetails));
      }
      
      newListing.images.forEach(image => {
        formData.append('images', image);
      });

      const response = await fetch('http://localhost:5000/api/market/listings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Listing created successfully"
        });
        setShowCreateListing(false);
        fetchListings();
        resetForm();
      } else {
        throw new Error('Failed to create listing');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create listing",
        variant: "destructive"
      });
    }
  };

  const handleBuyNow = async (listing: MarketListing) => {
    setSelectedListing(listing);
    
    try {
      const response = await fetch('http://localhost:5000/api/market/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          listingId: listing._id,
          paymentMethod: 'card',
          buyerDetails
        })
      });

      if (response.ok) {
        const orderData = await response.json();
        // Create mock payment data
        const payment = {
          orderId: orderData.order._id,
          amount: orderData.order.amount,
          currency: 'INR',
          description: listing.title,
          buyerEmail: buyerDetails.email,
          paymentMethods: ['card', 'upi', 'netbanking', 'wallet'],
          merchantInfo: {
            name: 'AquaAI Marketplace',
            logo: '/placeholder.svg'
          }
        };
        setPaymentData(payment);
        setShowPayment(true);
      } else {
        throw new Error('Failed to create order');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to initiate purchase",
        variant: "destructive"
      });
    }
  };

  const handlePayment = async () => {
    try {
      toast({
        title: "Payment Successful!",
        description: "Your purchase has been confirmed. Seller will contact you soon."
      });
      setShowPayment(false);
      setPaymentData(null);
      setSelectedListing(null);
      fetchListings();
      fetchOrders();
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setNewListing({
      type: 'pond',
      title: '',
      description: '',
      price: '',
      location: '',
      contactNumber: '',
      images: [],
      pondDetails: {
        area: '',
        depth: '',
        pondType: '',
        waterSource: '',
        age: ''
      },
      fishDetails: {
        species: '',
        quantity: '',
        averageWeight: '',
        age: '',
        healthStatus: '',
        feedType: ''
      }
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setNewListing(prev => ({
      ...prev,
      images: [...prev.images, ...files].slice(0, 5)
    }));
  };

  const removeImage = (index: number) => {
    setNewListing(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleLogout = () => {
    localStorage.removeItem("aqua_user");
    toast({
      title: "Logged out",
      description: "You have been logged out successfully",
    });
    navigate("/auth");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading marketplace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-gradient-ocean text-primary-foreground">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2">AquaAI Marketplace</h1>
              <p className="text-primary-foreground/80">
                Buy and sell ponds, fish, and aquaculture equipment
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => navigate("/dashboard")}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Dashboard
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="browse">Browse Listings</TabsTrigger>
            <TabsTrigger value="sell">Sell Items</TabsTrigger>
            <TabsTrigger value="orders">My Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search listings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Items</SelectItem>
                  <SelectItem value="pond">Ponds</SelectItem>
                  <SelectItem value="fish">Fish</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Listings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map((listing) => (
                <Card key={listing._id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative">
                    {listing.images.length > 0 ? (
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="w-full h-48 object-cover"
                      />
                    ) : (
                      <div className="w-full h-48 bg-muted flex items-center justify-center">
                        {listing.type === 'pond' ? (
                          <Waves className="h-12 w-12 text-muted-foreground" />
                        ) : (
                          <Fish className="h-12 w-12 text-muted-foreground" />
                        )}
                      </div>
                    )}
                    <Badge className="absolute top-2 right-2">
                      {listing.type === 'pond' ? 'Pond' : 'Fish'}
                    </Badge>
                  </div>
                  
                  <CardHeader>
                    <CardTitle className="text-lg">{listing.title}</CardTitle>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      {listing.location}
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {listing.description}
                    </p>
                    
                    {listing.type === 'pond' && listing.pondDetails && (
                      <div className="space-y-1 text-sm mb-4">
                        <div>Area: {listing.pondDetails.area} m²</div>
                        <div>Depth: {listing.pondDetails.depth} m</div>
                        <div>Type: {listing.pondDetails.pondType}</div>
                      </div>
                    )}
                    
                    {listing.type === 'fish' && listing.fishDetails && (
                      <div className="space-y-1 text-sm mb-4">
                        <div>Species: {listing.fishDetails.species}</div>
                        <div>Quantity: {listing.fishDetails.quantity}</div>
                        <div>Avg Weight: {listing.fishDetails.averageWeight}g</div>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-2xl font-bold text-primary">
                          ₹{listing.price.toLocaleString()}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Eye className="h-4 w-4" />
                          {listing.views} views
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Button
                          onClick={() => {
                            setBuyerDetails({
                              name: '',
                              email: '',
                              phone: '',
                              address: ''
                            });
                            setSelectedListing(listing);
                          }}
                          className="w-full"
                        >
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          Buy Now
                        </Button>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Phone className="h-4 w-4" />
                          {listing.contactNumber}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredListings.length === 0 && (
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">No listings found</div>
                <Button onClick={() => setActiveTab("sell")}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Listing
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="sell" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Create New Listing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Type</Label>
                    <Select
                      value={newListing.type}
                      onValueChange={(value: 'pond' | 'fish') => 
                        setNewListing(prev => ({ ...prev, type: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pond">Pond</SelectItem>
                        <SelectItem value="fish">Fish</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label>Price (₹)</Label>
                    <Input
                      type="number"
                      value={newListing.price}
                      onChange={(e) => setNewListing(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="Enter price"
                    />
                  </div>
                </div>

                <div>
                  <Label>Title</Label>
                  <Input
                    value={newListing.title}
                    onChange={(e) => setNewListing(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter listing title"
                  />
                </div>

                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={newListing.description}
                    onChange={(e) => setNewListing(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your item..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Location</Label>
                    <Input
                      value={newListing.location}
                      onChange={(e) => setNewListing(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="City, State"
                    />
                  </div>
                  
                  <div>
                    <Label>Contact Number</Label>
                    <Input
                      value={newListing.contactNumber}
                      onChange={(e) => setNewListing(prev => ({ ...prev, contactNumber: e.target.value }))}
                      placeholder="Your phone number"
                    />
                  </div>
                </div>

                {/* Type-specific fields */}
                {newListing.type === 'pond' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Pond Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>Area (m²)</Label>
                        <Input
                          type="number"
                          value={newListing.pondDetails.area}
                          onChange={(e) => setNewListing(prev => ({
                            ...prev,
                            pondDetails: { ...prev.pondDetails, area: e.target.value }
                          }))}
                        />
                      </div>
                      <div>
                        <Label>Depth (m)</Label>
                        <Input
                          type="number"
                          value={newListing.pondDetails.depth}
                          onChange={(e) => setNewListing(prev => ({
                            ...prev,
                            pondDetails: { ...prev.pondDetails, depth: e.target.value }
                          }))}
                        />
                      </div>
                      <div>
                        <Label>Age (years)</Label>
                        <Input
                          type="number"
                          value={newListing.pondDetails.age}
                          onChange={(e) => setNewListing(prev => ({
                            ...prev,
                            pondDetails: { ...prev.pondDetails, age: e.target.value }
                          }))}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Pond Type</Label>
                        <Select
                          value={newListing.pondDetails.pondType}
                          onValueChange={(value) => setNewListing(prev => ({
                            ...prev,
                            pondDetails: { ...prev.pondDetails, pondType: value }
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="earthen">Earthen</SelectItem>
                            <SelectItem value="concrete">Concrete</SelectItem>
                            <SelectItem value="liner">Liner</SelectItem>
                            <SelectItem value="biofloc">Biofloc</SelectItem>
                            <SelectItem value="RAS">RAS</SelectItem>
                            <SelectItem value="cage">Cage</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Water Source</Label>
                        <Input
                          value={newListing.pondDetails.waterSource}
                          onChange={(e) => setNewListing(prev => ({
                            ...prev,
                            pondDetails: { ...prev.pondDetails, waterSource: e.target.value }
                          }))}
                          placeholder="e.g., Borewell, River"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {newListing.type === 'fish' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Fish Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>Species</Label>
                        <Select
                          value={newListing.fishDetails.species}
                          onValueChange={(value) => setNewListing(prev => ({
                            ...prev,
                            fishDetails: { ...prev.fishDetails, species: value }
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select species" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Tilapia">Tilapia</SelectItem>
                            <SelectItem value="Catfish">Catfish</SelectItem>
                            <SelectItem value="Pangasius">Pangasius</SelectItem>
                            <SelectItem value="Shrimp">Shrimp</SelectItem>
                            <SelectItem value="Carp">Carp</SelectItem>
                            <SelectItem value="Seabass">Seabass</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Quantity</Label>
                        <Input
                          type="number"
                          value={newListing.fishDetails.quantity}
                          onChange={(e) => setNewListing(prev => ({
                            ...prev,
                            fishDetails: { ...prev.fishDetails, quantity: e.target.value }
                          }))}
                        />
                      </div>
                      <div>
                       
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>Age (weeks)</Label>
                        <Input
                          type="number"
                          value={newListing.fishDetails.age}
                          onChange={(e) => setNewListing(prev => ({
                            ...prev,
                            fishDetails: { ...prev.fishDetails, age: e.target.value }
                          }))}
                        />
                      </div>
                      <div>
                        <Label>Health Status</Label>
                        <Input
                          value={newListing.fishDetails.healthStatus}
                          onChange={(e) => setNewListing(prev => ({
                            ...prev,
                            fishDetails: { ...prev.fishDetails, healthStatus: e.target.value }
                          }))}
                          placeholder="e.g., Healthy, Good"
                        />
                      </div>
                      <div>
                        <Label>Feed Type</Label>
                        <Input
                          value={newListing.fishDetails.feedType}
                          onChange={(e) => setNewListing(prev => ({
                            ...prev,
                            fishDetails: { ...prev.fishDetails, feedType: e.target.value }
                          }))}
                          placeholder="e.g., Pellets, Natural"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Image Upload */}
                <div>
                  <Label>Images (Max 5)</Label>
                  <div className="mt-2">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center cursor-pointer hover:border-muted-foreground/50 transition-colors"
                    >
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        Click to upload images or drag and drop
                      </p>
                    </label>
                  </div>
                  
                  {newListing.images.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-4">
                      {newListing.images.map((image, index) => (
                        <div key={index} className="relative">
                          <img
                            src={URL.createObjectURL(image)}
                            alt={`Upload ${index + 1}`}
                            className="w-full h-20 object-cover rounded"
                          />
                          <Button
                            size="sm"
                            variant="destructive"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                            onClick={() => removeImage(index)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button onClick={handleCreateListing} className="w-full" size="lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Listing
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            {orders.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No orders found</p>
                <Button onClick={() => setActiveTab("browse")}>
                  Browse Listings
                </Button>
              </div>
            ) : (
              <div className="grid gap-4">
                {orders.map((order) => (
                  <Card key={order._id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{order.listingId?.title || 'Item'}</CardTitle>
                          <p className="text-sm text-muted-foreground">Order #{order.transactionId}</p>
                        </div>
                        <div className="text-right">
                          <Badge variant={order.paymentStatus === 'completed' ? 'default' : 'secondary'}>
                            {order.paymentStatus}
                          </Badge>
                          <p className="text-sm text-muted-foreground mt-1">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-semibold mb-2">Item Details</h4>
                          <div className="space-y-1 text-sm">
                            <div>Type: {order.listingId?.type || 'N/A'}</div>
                            <div>Location: {order.listingId?.location || 'N/A'}</div>
                            <div>Amount: ₹{order.amount.toLocaleString()}</div>
                            <div>Payment: {order.paymentMethod}</div>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-semibold mb-2">Buyer Details</h4>
                          <div className="space-y-1 text-sm">
                            <div>Name: {order.buyerDetails.name}</div>
                            <div>Email: {order.buyerDetails.email}</div>
                            <div>Phone: {order.buyerDetails.phone}</div>
                            <div>Status: {order.orderStatus}</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Buy Now Dialog */}
      <Dialog open={!!selectedListing && !showPayment} onOpenChange={() => setSelectedListing(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Purchase Details</DialogTitle>
          </DialogHeader>
          
          {selectedListing && (
            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold">{selectedListing.title}</h3>
                <p className="text-sm text-muted-foreground">{selectedListing.location}</p>
                <p className="text-2xl font-bold text-primary mt-2">
                  ₹{selectedListing.price.toLocaleString()}
                </p>
              </div>
              
              <div className="space-y-3">
                <div>
                  <Label>Your Name</Label>
                  <Input
                    value={buyerDetails.name}
                    onChange={(e) => setBuyerDetails(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={buyerDetails.email}
                    onChange={(e) => setBuyerDetails(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter your email"
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    value={buyerDetails.phone}
                    onChange={(e) => setBuyerDetails(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="Enter your phone number"
                  />
                </div>
                <div>
                  <Label>Address</Label>
                  <Textarea
                    value={buyerDetails.address}
                    onChange={(e) => setBuyerDetails(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Enter your address"
                    rows={3}
                  />
                </div>
              </div>
              
              <Button 
                onClick={() => handleBuyNow(selectedListing)} 
                className="w-full"
                disabled={!buyerDetails.name || !buyerDetails.email || !buyerDetails.phone}
              >
                Proceed to Payment
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={showPayment} onOpenChange={() => setShowPayment(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Complete Payment</DialogTitle>
          </DialogHeader>
          
          {paymentData && (
            <div className="space-y-4">
              <div className="border rounded-lg p-4 bg-muted/50">
                <div className="flex items-center gap-3 mb-3">
                  <img src="/placeholder.svg" alt="AquaAI" className="h-8 w-8" />
                  <div>
                    <p className="font-semibold">{paymentData.merchantInfo.name}</p>
                    <p className="text-sm text-muted-foreground">Secure Payment</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Item:</span>
                    <span className="font-medium">{paymentData.description}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Amount:</span>
                    <span className="font-bold text-lg">₹{paymentData.amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <Label>Select Payment Method</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {paymentData.paymentMethods.map((method) => (
                    <Button
                      key={method}
                      variant={selectedPaymentMethod === method ? "default" : "outline"}
                      onClick={() => setSelectedPaymentMethod(method)}
                      className="flex items-center gap-2"
                    >
                      {method === 'card' && <CreditCard className="h-4 w-4" />}
                      {method === 'upi' && <Smartphone className="h-4 w-4" />}
                      {method === 'netbanking' && <Building className="h-4 w-4" />}
                      {method === 'wallet' && <Wallet className="h-4 w-4" />}
                      {method.charAt(0).toUpperCase() + method.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>
              
              <Button 
                onClick={handlePayment} 
                className="w-full"
                disabled={!selectedPaymentMethod}
              >
                Pay ₹{paymentData.amount.toLocaleString()}
              </Button>
              
              <p className="text-xs text-muted-foreground text-center">
                Your payment is secured with 256-bit SSL encryption
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Market;