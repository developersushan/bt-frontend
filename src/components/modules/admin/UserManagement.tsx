"use client";

import React, { useState } from "react";
import {
  HiOutlineSearch,
  HiOutlineDotsVertical,
  HiOutlineUserAdd,
  HiOutlineBan,
  HiOutlineCheckCircle,
  HiOutlineTrash,
  HiOutlinePencil,
  HiOutlineEye, // ✅ View এর জন্য আইকন
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from "react-icons/hi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
// ✅ AlertDialog ইমপোর্ট করুন (Delete কনফার্মেশনের জন্য)
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User } from "@/types/auth.types";
import EditUserModal from "./EditUserModal";

const UserManagement = ({ allUsers }: { allUsers: { data: User[] } }) => {
  console.log("All Users:", allUsers?.data); // ✅ লগিং করুন
  const [users, setUsers] = useState(allUsers?.data || []);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  // ✅ Delete Dialog State
  const [deleteUserId, setDeleteUserId] = useState<number | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // ✅ View User Dialog State
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  //Edit User Modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Search and filter logic
  const filteredUsers = users.filter((user) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      (user?.name?.toLowerCase() || "").includes(searchLower) ||
      (user?.email?.toLowerCase() || "").includes(searchLower) ||
      (user?.phone || "").includes(searchTerm);
    const matchesStatus =
      statusFilter === "All" ||
      user.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  // ✅ Delete Confirmation
  const handleDeleteClick = (id: number) => {
    setDeleteUserId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (deleteUserId) {
      setUsers(users.filter((u) => u.id !== deleteUserId));
      setDeleteUserId(null);
    }
    setIsDeleteDialogOpen(false);
  };

  // ✅ View User
  const handleViewClick = (user: User) => {
    setViewUser(user);
    setIsViewDialogOpen(true);
  };
  const handleUpdateUser = (updatedUser: User) => {
    setUsers(users.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    setIsEditModalOpen(false);
    setEditingUser(null);

    // এখানে আপনার API কল করবেন (যেমন: await axios.put(`/api/users/${updatedUser.id}`, updatedUser))
    console.log("Updated User Data to send to API:", updatedUser);
  };

  // Status Badge
  const getStatusBadge = (status: string) => {
    const normalizedStatus = status?.toLowerCase();
    switch (normalizedStatus) {
      case "active":
        return (
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 hover:bg-green-500/30">
            Active
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/30">
            Pending
          </Badge>
        );
      case "banned":
      case "inactive":
        return (
          <Badge className="bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30">
            {status}
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-gray-300 p-4 md:p-2 font-sans">
      <div className="w-full mx-auto space-y-3">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              User Management
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Manage all registered users, their balances, and statuses.
            </p>
          </div>
        </div>

        {/* Search and Filter */}
        <Card className="bg-[#111827] border-gray-800">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-96">
                <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 h-4 w-4" />
                <Input
                  placeholder="Search by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-10 bg-[#1F2937] border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-yellow-500"
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-full md:w-45 bg-[#1F2937] border-gray-700 text-white">
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent className="bg-[#1F2937] border-gray-700 text-white">
                  <SelectItem value="All">All Users</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* User Table */}
        <Card className="bg-[#111827] border-gray-800 overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-gray-800">
            <CardTitle className="text-lg text-white">
              All Users ({filteredUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-[#1F2937]">
                  <TableRow className="border-gray-800 hover:bg-[#1F2937]">
                    <TableHead className="text-gray-400 font-medium">
                      User
                    </TableHead>
                    <TableHead className="text-gray-400 font-medium">
                      Contact
                    </TableHead>
                    <TableHead className="text-gray-400 font-medium">
                      Roles & VIP
                    </TableHead>
                    <TableHead className="text-gray-400 font-medium">
                      Wallet
                    </TableHead>
                    <TableHead className="text-gray-400 font-medium">
                      Status
                    </TableHead>
                    <TableHead className="text-gray-400 font-medium text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentUsers.length > 0 ? (
                    currentUsers.map((user) => (
                      <TableRow
                        key={user.id}
                        className="border-gray-800 hover:bg-[#1F2937]/50 transition-colors"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 border border-gray-700">
                              <AvatarFallback className="bg-yellow-500 text-black font-bold text-xs">
                                {user.name
                                  ? user.name
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")
                                      .toUpperCase()
                                  : "U"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-white">
                                {user.name || "No Name"}
                              </p>
                              <p className="text-xs text-gray-500">
                                ID: #{user.id.toString().padStart(4, "0")}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-white">
                            {user.email || "No Email"}
                          </p>
                          <p className="text-xs text-gray-500">{user.phone}</p>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1 items-start">
                            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-xs">
                              {user.vip_level || "VIP0"}
                            </Badge>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {user.roles?.map((role, idx) => (
                                <Badge
                                  key={idx}
                                  variant="outline"
                                  className="text-[10px] px-1.5 py-0 border-gray-600 text-gray-300"
                                >
                                  {role}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <p className="font-bold text-green-400 text-sm">
                              {user.wallet?.currency || "BDT"}{" "}
                              {Number(
                                user.wallet?.balance || 0,
                              ).toLocaleString()}
                            </p>
                            {Number(user.wallet?.locked_balance || 0) > 0 && (
                              <p className="text-xs text-orange-400">
                                Locked:{" "}
                                {Number(
                                  user.wallet.locked_balance,
                                ).toLocaleString()}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(user.status)}</TableCell>

                        {/* ✅ Actions Column - Edit, View, Delete */}
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* ✅ View Button */}
                            <button
                              onClick={() => handleViewClick(user)}
                              className="h-8 w-8 flex items-center justify-center rounded-md bg-blue-500/10 border border-blue-500/30 text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/50 transition-all shadow-sm"
                              title="View Details"
                            >
                              <HiOutlineEye className="h-4 w-4" />
                            </button>

                            {/* ✅ Edit Button */}
                            <button
                              onClick={() => {
                                setEditingUser(user);
                                setIsEditModalOpen(true);
                              }}
                              className="h-8 w-8 flex items-center justify-center rounded-md bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20 hover:border-yellow-500/50 transition-all shadow-sm"
                              title="Edit User"
                            >
                              <HiOutlinePencil className="h-4 w-4" />
                            </button>
                            <EditUserModal
                              isOpen={isEditModalOpen}
                              onClose={() => {
                                setIsEditModalOpen(false);
                                setEditingUser(null);
                              }}
                              user={editingUser}
                              onSave={handleUpdateUser}
                            />

                            {/* ✅ Delete Button */}
                            <button
                              onClick={() => handleDeleteClick(user.id)}
                              className="h-8 w-8 flex items-center justify-center rounded-md bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-500/50 transition-all shadow-sm"
                              title="Delete User"
                            >
                              <HiOutlineTrash className="h-4 w-4" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-12 text-gray-500"
                      >
                        No users found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination (অপরিবর্তিত) */}
            {filteredUsers.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-800 gap-4">
                <p className="text-sm text-gray-400">
                  Showing{" "}
                  <span className="text-white font-medium">
                    {indexOfFirstUser + 1}
                  </span>{" "}
                  to{" "}
                  <span className="text-white font-medium">
                    {Math.min(indexOfLastUser, filteredUsers.length)}
                  </span>{" "}
                  of{" "}
                  <span className="text-white font-medium">
                    {filteredUsers.length}
                  </span>{" "}
                  users
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50"
                  >
                    <HiOutlineChevronLeft className="h-4 w-4 mr-1" /> Prev
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className={`w-8 h-8 p-0 ${currentPage === page ? "bg-yellow-500 text-black hover:bg-yellow-600" : "border-gray-700 text-gray-300 hover:bg-gray-800"}`}
                        >
                          {page}
                        </Button>
                      ),
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(p + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50"
                  >
                    Next <HiOutlineChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ✅ Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent className="bg-[#111827] border-gray-800 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              This action cannot be undone. This will permanently delete the
              user and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-gray-700 text-gray-300 hover:bg-gray-800">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ✅ View User Dialog (সিম্পল ডিটেইলস) */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="bg-[#111827] border-gray-800 text-white max-w-[1100px] p-5 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">User Details</DialogTitle>
            <DialogDescription className="text-gray-400">
              Full information for User ID: #
              {viewUser?.id.toString().padStart(4, "0")}
            </DialogDescription>
          </DialogHeader>

          {viewUser && (
            <div className="space-y-6 py-4 text-sm">
              {/* ১. Basic Information */}
              <div className="space-y-3">
                <h3 className="text-yellow-500 font-semibold border-b border-gray-800 pb-2">
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-500 text-xs">Name</span>
                    <p className="font-medium">{viewUser.name || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Nickname</span>
                    <p className="font-medium">{viewUser?.nickname || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Phone</span>
                    <p className="font-medium">{viewUser?.phone || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Email</span>
                    <p className="font-medium">{viewUser.email || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">WhatsApp</span>
                    <p className="font-medium">{viewUser?.whatsapp || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">
                      Withdrawer Name
                    </span>
                    <p className="font-medium">
                      {viewUser?.withdrawer_name || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* ২. Account & Status */}
              <div className="space-y-3">
                <h3 className="text-blue-400 font-semibold border-b border-gray-800 pb-2">
                  Account & Status
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-500 text-xs">VIP Level</span>
                    <p className="font-medium text-blue-400">
                      {viewUser.vip_level}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Status</span>
                    <p
                      className={`font-medium ${viewUser.is_active ? "text-green-400" : "text-red-400"}`}
                    >
                      {viewUser.is_active ? "Active" : "Inactive"}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Roles</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {viewUser.roles?.map((role, idx) => (
                        <Badge
                          key={idx}
                          variant="outline"
                          className="text-[10px] px-2 py-0.5 border-gray-600 text-gray-300"
                        >
                          {role}
                        </Badge>
                      )) || "N/A"}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Joined Date</span>
                    <p className="font-medium">{viewUser.joined_date}</p>
                  </div>
                </div>
              </div>

              {/* ৩. Wallet Information */}
              <div className="space-y-3">
                <h3 className="text-green-400 font-semibold border-b border-gray-800 pb-2">
                  Wallet Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#1F2937] p-4 rounded-lg border border-gray-700">
                  <div>
                    <span className="text-gray-500 text-xs">Main Balance</span>
                    <p className="font-bold text-green-400 text-lg">
                      {viewUser.wallet?.currency}{" "}
                      {Number(viewUser.wallet?.balance || 0).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">
                      Locked Balance
                    </span>
                    <p className="font-bold text-orange-400 text-lg">
                      {viewUser.wallet?.currency}{" "}
                      {Number(
                        viewUser.wallet?.locked_balance || 0,
                      ).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Currency</span>
                    <p className="font-bold text-gray-300 text-lg">
                      {viewUser.wallet?.currency}
                    </p>
                  </div>
                </div>
              </div>

              {/* ৪. E-Wallet Information */}
              <div className="space-y-3">
                <h3 className="text-purple-400 font-semibold border-b border-gray-800 pb-2">
                  Linked E-Wallets
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {viewUser?.ewallets &&
                  Object.keys(viewUser.ewallets).length > 0 ? (
                    Object.entries(viewUser.ewallets).map(
                      ([key, value]: [string, any]) => (
                        <div
                          key={key}
                          className="bg-[#1F2937] p-3 rounded-lg border border-gray-700"
                        >
                          <p className="text-xs text-gray-500 uppercase font-bold mb-1">
                            {key}
                          </p>
                          <p className="font-medium text-white">
                            {value?.account_number}
                          </p>
                          <p className="text-xs text-gray-400">
                            Name: {value.name_on_card}
                          </p>
                          <p className="text-[10px] text-gray-500 mt-1">
                            Linked: {value.linked_at}
                          </p>
                        </div>
                      ),
                    )
                  ) : (
                    <p className="text-gray-500">No e-wallets linked.</p>
                  )}
                </div>
              </div>

              {/* ৫. IDs (Social) */}
              {(viewUser.facebook_id || viewUser.google_id) && (
                <div className="space-y-3">
                  <h3 className="text-gray-400 font-semibold border-b border-gray-800 pb-2">
                    Social IDs
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {viewUser.facebook_id && (
                      <div>
                        <span className="text-gray-500 text-xs">
                          Facebook ID
                        </span>
                        <p className="font-medium truncate">
                          {viewUser.facebook_id}
                        </p>
                      </div>
                    )}
                    {viewUser.google_id && (
                      <div>
                        <span className="text-gray-500 text-xs">Google ID</span>
                        <p className="font-medium truncate">
                          {viewUser.google_id}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserManagement;
