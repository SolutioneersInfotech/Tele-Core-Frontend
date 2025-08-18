import React, { useEffect, useState } from "react";
import Icon from "../../../components/AppIcon";
import Button from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { useRecordings } from "api/hook/getTwilioCallRecording";
import BlueLoader from "utils/loader";

const CallHistoryTable = ({
  // callHistory,
  onPlayRecording,
  onBulkAction,
  // selectedCalls,
  onSelectCall,
  onSelectAll,
  sortConfig,
  onSort,
}) => {
  const [hoveredRow, setHoveredRow] = useState(null);
  const [callHistory, setCallHistory] = useState(null);
  const [playSelectedAudio, setPlaySelectedAudio] = useState(null);

  const { data, isLoading, error } = useRecordings();

  useEffect(() => {
    if (data) {
      setCallHistory(data);
    }
  }, [data]);

  const handlePlay = (callsid) => {
    setPlaySelectedAudio(callsid); // jis audio pe click hoga uska URL save
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: {
        color: "bg-success text-success-foreground",
        icon: "CheckCircle",
      },
      "in-progress": {
        color: "bg-warning text-warning-foreground",
        icon: "Clock",
      },
      pending: {
        color: "bg-secondary text-secondary-foreground",
        icon: "Timer",
      },
      failed: {
        color: "bg-destructive text-destructive-foreground",
        icon: "XCircle",
      },
    };

    const config = statusConfig[status] || statusConfig["pending"];

    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${config.color}`}
      >
        <Icon name={config.icon} size={12} className="mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1).replace("-", " ")}
      </span>
    );
  };

  const getOutcomeBadge = (outcome) => {
    const outcomeConfig = {
      interested: {
        color: "bg-success/10 text-success border border-success/20",
      },
      "not-interested": {
        color:
          "bg-destructive/10 text-destructive border border-destructive/20",
      },
      "callback-requested": {
        color: "bg-warning/10 text-warning border border-warning/20",
      },
      voicemail: {
        color: "bg-secondary/10 text-secondary border border-secondary/20",
      },
      "no-answer": {
        color: "bg-muted text-muted-foreground border border-border",
      },
      "wrong-number": {
        color:
          "bg-destructive/10 text-destructive border border-destructive/20",
      },
    };

    const config = outcomeConfig[outcome] || outcomeConfig["no-answer"];

    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${config.color}`}
      >
        {outcome
          .split("-")
          ?.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ")}
      </span>
    );
  };

  const formatDuration = (seconds) => {
    if (!seconds || seconds === 0) return "--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDateTime = (dateTime) => {
    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const getSortIcon = (column) => {
    if (sortConfig.key !== column) return "ArrowUpDown";
    return sortConfig.direction === "asc" ? "ArrowUp" : "ArrowDown";
  };

  const handleSort = (column) => {
    onSort(column);
  };

  const isAllSelected =
    callHistory?.length === callHistory?.length && callHistory?.length > 0;
  const isIndeterminate =
    callHistory?.length > 0 && callHistory?.length < callHistory?.length;

  console.log("callHistory", callHistory);

  console.log("playSelectedAudio", playSelectedAudio);

  if (isLoading || error) {
    return (
      <div className="flex justify-center items-center min-h-[150px]">
        {isLoading ? <BlueLoader size={96} /> : "Error fetching recordings"}
      </div>
    );
  }
  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Table Header */}
      <div className="border-b border-border bg-muted/50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Checkbox
                checked={isAllSelected}
                indeterminate={isIndeterminate}
                onChange={onSelectAll}
                label={`Select all (${callHistory?.length})`}
              />
            </div>
            {callHistory?.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">
                  {callHistory?.length} selected
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onBulkAction("tag")}
                  iconName="Tag"
                  iconPosition="left"
                >
                  Tag
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onBulkAction("export")}
                  iconName="Download"
                  iconPosition="left"
                >
                  Export
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/30">
            <tr>
              <th className="w-12 px-6 py-3"></th>
              <th className="text-left px-6 py-3">
                <button
                  onClick={() => handleSort("contact")}
                  className="flex items-center space-x-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  <span>Contact</span>
                  <Icon name={getSortIcon("contact")} size={14} />
                </button>
              </th>
              <th className="text-left px-6 py-3">
                <button
                  onClick={() => handleSort("dateTime")}
                  className="flex items-center space-x-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  <span>Date & Time</span>
                  <Icon name={getSortIcon("dateTime")} size={14} />
                </button>
              </th>
              <th className="text-left px-6 py-3">
                <button
                  onClick={() => handleSort("template")}
                  className="flex items-center space-x-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  <span>Template</span>
                  <Icon name={getSortIcon("template")} size={14} />
                </button>
              </th>
              <th className="text-left px-6 py-3">
                <button
                  onClick={() => handleSort("duration")}
                  className="flex items-center space-x-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  <span>Duration</span>
                  <Icon name={getSortIcon("duration")} size={14} />
                </button>
              </th>
              <th className="text-left px-6 py-3">Status</th>
              <th className="text-left px-6 py-3">Outcome</th>
              {/* <th className="text-center px-6 py-3">Actions</th> */}
              <th className="text-center px-6 py-3">Play</th>
            </tr>
          </thead>
          <tbody>
            {callHistory?.map((call) => {
              const dateTime = formatDateTime(call.dateCreated);
              const isSelected = Array.isArray(data) && data.includes(call.id);
              const isHovered = hoveredRow === call.id;

              return (
                <tr
                  key={call.callSid}
                  className={`border-b border-border transition-colors ${
                    isSelected
                      ? "bg-primary/5"
                      : isHovered
                      ? "bg-muted/30"
                      : "hover:bg-muted/30"
                  }`}
                  onMouseEnter={() => setHoveredRow(call.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <td className="px-6 py-4">
                    <Checkbox
                      checked={isSelected}
                      onChange={() => onSelectCall(call.id)}
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">
                        {call.contactName}
                      </span>
                      <span className="text-sm text-muted-foreground font-mono">
                        {call.phoneNumber}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">
                        {dateTime.date}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">
                        {dateTime.time}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-foreground">
                      {call.templateName}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-mono text-foreground">
                      {formatDuration(call.duration)}
                    </span>
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(call.status)}</td>
                  <td className="px-6 py-4">
                    {call.outcome && getOutcomeBadge(call.outcome)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center space-x-2">
                      
                     
                      {playSelectedAudio == call.sid  ? (
                        <div className="mt-4">
                          <audio controls autoPlay>
                            <source
                              src={`https://tele-core-production.up.railway.app/api/play-recordings/${call.sid}`}
                              type="audio/mpeg"
                            />
                            Your browser does not support the audio element.
                          </audio>
                        </div>
                      ) :  <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-foreground"
                        onClick={() => handlePlay(call.sid)}
                      >
                        <Icon name="Play" size={16} />
                      </Button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile/Tablet Cards */}
      <div className="lg:hidden">
        {callHistory?.map((call) => {
          const dateTime = formatDateTime(call.dateTime);
          const isSelected = data.includes(call.id);

          return (
            <div
              key={call.callSid}
              className={`border-b border-border p-4 transition-colors ${
                isSelected ? "bg-primary/5" : "hover:bg-muted/30"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start space-x-3">
                  <Checkbox
                    checked={isSelected}
                    onChange={() => onSelectCall(call.id)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground">
                      {call.contactName}
                    </h3>
                    <p className="text-sm text-muted-foreground font-mono">
                      {call.phoneNumber}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {call.hasRecording && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onPlayRecording(call)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Icon name="Play" size={16} />
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Date & Time
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    {dateTime.date}
                  </p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {dateTime.time}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Duration</p>
                  <p className="text-sm font-mono text-foreground">
                    {formatDuration(call.duration)}
                  </p>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-xs text-muted-foreground mb-1">Template</p>
                <p className="text-sm text-foreground">{call.templateName}</p>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getStatusBadge(call.status)}
                  {call.outcome && getOutcomeBadge(call.outcome)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {callHistory?.length === 0 && (
        <div className="text-center py-12">
          <Icon
            name="Phone"
            size={48}
            className="text-muted-foreground mx-auto mb-4"
          />
          <h3 className="text-lg font-medium text-foreground mb-2">
            No call history found
          </h3>
          <p className="text-muted-foreground mb-4">
            No calls match your current filter criteria.
          </p>
          <Button variant="outline" iconName="RefreshCw" iconPosition="left">
            Refresh Data
          </Button>
        </div>
      )}
    </div>
  );
};

export default CallHistoryTable;
