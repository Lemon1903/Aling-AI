"use client";

import { Brain, Radio, Target, TrendingUp, Users, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface LiveProps {
  theme: string;
}

function Live({ theme }: LiveProps) {
  // Mock live session data
  const liveSessionsData = [
    {
      date: "2025-08-16",
      duration: "2h 15m",
      viewers: 87,
      sales: 23,
      revenue: 12450.5,
      engagement: 78.5,
    },
    {
      date: "2025-08-15",
      duration: "1h 45m",
      viewers: 65,
      sales: 18,
      revenue: 9320.75,
      engagement: 65.2,
    },
    {
      date: "2025-08-14",
      duration: "3h 05m",
      viewers: 102,
      sales: 31,
      revenue: 18750.25,
      engagement: 82.1,
    },
  ];

  const topLiveProducts = [
    { name: "Wireless Earbuds", liveSales: 45, normalSales: 12, improvement: "+275%" },
    { name: "Phone Case", liveSales: 38, normalSales: 8, improvement: "+375%" },
    { name: "Power Bank", liveSales: 29, normalSales: 15, improvement: "+93%" },
  ];

  return (
    <div className="space-y-6">
      {/* Live Performance Metrics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <Card
          className={cn(
            "border-2 border-[var(--color-insights-red-border-light)]",
            theme === "dark"
              ? "bg-[var(--color-insights-red-bg-dark)]/30"
              : "bg-[var(--color-insights-red-bg-light)]",
          )}
        >
          <CardContent className="p-4 text-center">
            <Radio
              className={cn(
                "mx-auto mb-2 h-8 w-8",
                theme === "dark"
                  ? "text-[var(--color-insights-red-dark)]"
                  : "text-[var(--color-insights-red-light)]",
              )}
            />
            <div
              className={cn(
                "text-2xl font-bold",
                theme === "dark"
                  ? "text-[var(--color-insights-red-text-dark)]"
                  : "text-[var(--color-insights-red-text-light)]",
              )}
            >
              {liveSessionsData.length}
            </div>
            <div
              className={cn(
                "text-sm",
                theme === "dark"
                  ? "text-[var(--color-insights-red-dark)]"
                  : "text-[var(--color-insights-red-light)]",
              )}
            >
              Live Sessions
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            "border-2 border-[var(--color-insights-blue-border-light)]",
            theme === "dark"
              ? "bg-[var(--color-insights-blue-bg-dark)]/30"
              : "bg-[var(--color-insights-blue-bg-light)]",
          )}
        >
          <CardContent className="p-4 text-center">
            <Users
              className={cn(
                "mx-auto mb-2 h-8 w-8",
                theme === "dark"
                  ? "text-[var(--color-insights-blue-dark)]"
                  : "text-[var(--color-insights-blue-light)]",
              )}
            />
            <div
              className={cn(
                "text-2xl font-bold",
                theme === "dark"
                  ? "text-[var(--color-insights-blue-text-dark)]"
                  : "text-[var(--color-insights-blue-text-light)]",
              )}
            >
              {liveSessionsData.reduce((sum, session) => sum + session.viewers, 0)}
            </div>
            <div
              className={cn(
                "text-sm",
                theme === "dark"
                  ? "text-[var(--color-insights-blue-dark)]"
                  : "text-[var(--color-insights-blue-light)]",
              )}
            >
              Total Viewers
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            "border-2 border-[var(--color-insights-green-border-light)]",
            theme === "dark"
              ? "bg-[var(--color-insights-green-bg-dark)]/30"
              : "bg-[var(--color-insights-green-bg-light)]",
          )}
        >
          <CardContent className="p-4 text-center">
            <TrendingUp
              className={cn(
                "mx-auto mb-2 h-8 w-8",
                theme === "dark"
                  ? "text-[var(--color-insights-green-dark)]"
                  : "text-[var(--color-insights-green-light)]",
              )}
            />
            <div
              className={cn(
                "text-2xl font-bold",
                theme === "dark"
                  ? "text-[var(--color-insights-green-text-dark)]"
                  : "text-[var(--color-insights-green-text-light)]",
              )}
            >
              ₱{liveSessionsData.reduce((sum, session) => sum + session.revenue, 0).toFixed(2)}
            </div>
            <div
              className={cn(
                "text-sm",
                theme === "dark"
                  ? "text-[var(--color-insights-green-dark)]"
                  : "text-[var(--color-insights-green-light)]",
              )}
            >
              Live Revenue
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            "border-2 border-[var(--color-insights-purple-border-light)]",
            theme === "dark"
              ? "bg-[var(--color-insights-purple-bg-dark)]/30"
              : "bg-[var(--color-insights-purple-bg-light)]",
          )}
        >
          <CardContent className="p-4 text-center">
            <Target
              className={cn(
                "mx-auto mb-2 h-8 w-8",
                theme === "dark"
                  ? "text-[var(--color-insights-purple-dark)]"
                  : "text-[var(--color-insights-purple-light)]",
              )}
            />
            <div
              className={cn(
                "text-2xl font-bold",
                theme === "dark"
                  ? "text-[var(--color-insights-purple-text-dark)]"
                  : "text-[var(--color-insights-purple-text-light)]",
              )}
            >
              {(
                liveSessionsData.reduce((sum, session) => sum + session.engagement, 0) /
                liveSessionsData.length
              ).toFixed(1)}
              %
            </div>
            <div
              className={cn(
                "text-sm",
                theme === "dark"
                  ? "text-[var(--color-insights-purple-dark)]"
                  : "text-[var(--color-insights-purple-light)]",
              )}
            >
              Avg Engagement
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Sessions History */}
      <Card
        className={cn(
          theme === "dark"
            ? "border-[var(--color-insights-slate-border-dark)] bg-[var(--color-insights-slate-bg-dark)]"
            : "border-[var(--color-insights-gray-border-light)] bg-white",
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "flex items-center gap-2",
              theme === "dark"
                ? "text-[var(--color-insights-gray-text-dark)]"
                : "text-[var(--color-insights-gray-text-light)]",
            )}
          >
            <Radio className="h-5 w-5 text-[var(--color-insights-red-light)]" />
            Recent Live Sessions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr
                  className={cn(
                    "border-b",
                    theme === "dark"
                      ? "border-[var(--color-insights-slate-border-darker)]"
                      : "border-[var(--color-insights-gray-border-light)]",
                  )}
                >
                  <th
                    className={cn(
                      "p-3 text-left",
                      theme === "dark"
                        ? "text-[var(--color-insights-gray-dark)]"
                        : "text-[var(--color-insights-gray-text-light)]",
                    )}
                  >
                    Date
                  </th>
                  <th
                    className={cn(
                      "p-3 text-left",
                      theme === "dark"
                        ? "text-[var(--color-insights-gray-dark)]"
                        : "text-[var(--color-insights-gray-text-light)]",
                    )}
                  >
                    Duration
                  </th>
                  <th
                    className={cn(
                      "p-3 text-left",
                      theme === "dark"
                        ? "text-[var(--color-insights-gray-dark)]"
                        : "text-[var(--color-insights-gray-text-light)]",
                    )}
                  >
                    Viewers
                  </th>
                  <th
                    className={cn(
                      "p-3 text-left",
                      theme === "dark"
                        ? "text-[var(--color-insights-gray-dark)]"
                        : "text-[var(--color-insights-gray-text-light)]",
                    )}
                  >
                    Sales
                  </th>
                  <th
                    className={cn(
                      "p-3 text-left",
                      theme === "dark"
                        ? "text-[var(--color-insights-gray-dark)]"
                        : "text-[var(--color-insights-gray-text-light)]",
                    )}
                  >
                    Revenue
                  </th>
                  <th
                    className={cn(
                      "p-3 text-left",
                      theme === "dark"
                        ? "text-[var(--color-insights-gray-dark)]"
                        : "text-[var(--color-insights-gray-text-light)]",
                    )}
                  >
                    Engagement
                  </th>
                </tr>
              </thead>
              <tbody>
                {liveSessionsData.map((session, index) => (
                  <tr
                    key={index}
                    className={cn(
                      "border-b",
                      theme === "dark"
                        ? "border-[var(--color-insights-slate-border-dark)]"
                        : "border-[var(--color-insights-gray-border-lighter)]",
                    )}
                  >
                    <td
                      className={cn(
                        "p-3",
                        theme === "dark"
                          ? "text-[var(--color-insights-gray-text-dark)]"
                          : "text-[var(--color-insights-gray-text-light)]",
                      )}
                    >
                      {new Date(session.date).toLocaleDateString()}
                    </td>
                    <td
                      className={cn(
                        "p-3",
                        theme === "dark"
                          ? "text-[var(--color-insights-gray-dark)]"
                          : "text-[var(--color-insights-gray-light)]",
                      )}
                    >
                      {session.duration}
                    </td>
                    <td
                      className={cn(
                        "p-3",
                        theme === "dark"
                          ? "text-[var(--color-insights-blue-dark)]"
                          : "text-[var(--color-insights-blue-light)]",
                      )}
                    >
                      {session.viewers}
                    </td>
                    <td
                      className={cn(
                        "p-3",
                        theme === "dark"
                          ? "text-[var(--color-insights-green-dark)]"
                          : "text-[var(--color-insights-green-light)]",
                      )}
                    >
                      {session.sales} items
                    </td>
                    <td
                      className={cn(
                        "p-3",
                        theme === "dark"
                          ? "text-[var(--color-insights-green-dark)]"
                          : "text-[var(--color-insights-green-light)]",
                      )}
                    >
                      ₱{session.revenue.toFixed(2)}
                    </td>
                    <td
                      className={cn(
                        "p-3",
                        theme === "dark"
                          ? "text-[var(--color-insights-purple-dark)]"
                          : "text-[var(--color-insights-purple-light)]",
                      )}
                    >
                      {session.engagement}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Live vs Normal Performance */}
      <Card
        className={cn(
          theme === "dark"
            ? "border-[var(--color-insights-slate-border-dark)] bg-gradient-to-r from-[var(--color-insights-slate-bg-dark)] to-[var(--color-insights-slate-bg-darker)]"
            : "border-[var(--color-insights-gray-border-light)] bg-gradient-to-r from-[var(--color-insights-gray-bg-light)] to-white",
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "flex items-center gap-2",
              theme === "dark"
                ? "text-[var(--color-insights-gray-text-dark)]"
                : "text-[var(--color-insights-gray-text-light)]",
            )}
          >
            <Zap className="h-5 w-5 text-[var(--color-insights-yellow-accent)]" />
            Live Selling Performance vs Normal Sales
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topLiveProducts.map((product, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-center justify-between rounded-lg border p-4",
                  theme === "dark"
                    ? "border-[var(--color-insights-slate-border-dark)] bg-[var(--color-insights-slate-bg-dark)]"
                    : "border-[var(--color-insights-gray-border-light)] bg-white",
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-insights-yellow-accent)] text-sm font-bold text-white">
                    {index + 1}
                  </div>
                  <div>
                    <h4
                      className={cn(
                        "font-medium",
                        theme === "dark"
                          ? "text-[var(--color-insights-gray-text-dark)]"
                          : "text-[var(--color-insights-gray-text-light)]",
                      )}
                    >
                      {product.name}
                    </h4>
                    <p
                      className={cn(
                        "text-sm",
                        theme === "dark"
                          ? "text-[var(--color-insights-gray-light)]"
                          : "text-[var(--color-insights-gray-light)]",
                      )}
                    >
                      Live: {product.liveSales} | Normal: {product.normalSales}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-[var(--color-insights-green-light)]">
                    {product.improvement}
                  </div>
                  <p
                    className={cn(
                      "text-xs",
                      theme === "dark"
                        ? "text-[var(--color-insights-gray-light)]"
                        : "text-[var(--color-insights-gray-light)]",
                    )}
                  >
                    improvement
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Insights and Tips */}
      <Card
        className={cn(
          theme === "dark"
            ? "border-[var(--color-insights-slate-border-dark)] bg-[var(--color-insights-slate-bg-dark)]"
            : "border-[var(--color-insights-gray-border-light)] bg-white",
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "flex items-center gap-2",
              theme === "dark"
                ? "text-[var(--color-insights-gray-text-dark)]"
                : "text-[var(--color-insights-gray-text-light)]",
            )}
          >
            <Brain className="h-5 w-5 text-[var(--color-insights-purple-accent)]" />
            Live Streaming Insights & Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h4
                className={cn(
                  "font-semibold",
                  theme === "dark"
                    ? "text-[var(--color-insights-blue-text-dark)]"
                    : "text-[var(--color-insights-blue-text-light)]",
                )}
              >
                📊 Performance Insights
              </h4>
              <div className="space-y-2 text-sm">
                <p
                  className={cn(
                    theme === "dark"
                      ? "text-[var(--color-insights-gray-text-dark)]"
                      : "text-[var(--color-insights-gray-text-light)]",
                  )}
                >
                  • Best performing time: 7-9 PM (avg 85 viewers)
                </p>
                <p
                  className={cn(
                    theme === "dark"
                      ? "text-[var(--color-insights-gray-text-dark)]"
                      : "text-[var(--color-insights-gray-text-light)]",
                  )}
                >
                  • Optimal session length: 2-3 hours for max engagement
                </p>
                <p
                  className={cn(
                    theme === "dark"
                      ? "text-[var(--color-insights-gray-text-dark)]"
                      : "text-[var(--color-insights-gray-text-light)]",
                  )}
                >
                  • Conversion rate: 28% higher during live sessions
                </p>
                <p
                  className={cn(
                    theme === "dark"
                      ? "text-[var(--color-insights-gray-text-dark)]"
                      : "text-[var(--color-insights-gray-text-light)]",
                  )}
                >
                  • Peak engagement: First 30 mins and last 15 mins
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <h4
                className={cn(
                  "font-semibold",
                  theme === "dark"
                    ? "text-[var(--color-insights-green-text-dark)]"
                    : "text-[var(--color-insights-green-text-light)]",
                )}
              >
                💡 Optimization Tips
              </h4>
              <div className="space-y-2 text-sm">
                <p
                  className={cn(
                    theme === "dark"
                      ? "text-[var(--color-insights-gray-text-dark)]"
                      : "text-[var(--color-insights-gray-text-light)]",
                  )}
                >
                  • Start with high-engagement products (phones, accessories)
                </p>
                <p
                  className={cn(
                    theme === "dark"
                      ? "text-[var(--color-insights-gray-text-dark)]"
                      : "text-[var(--color-insights-gray-text-light)]",
                  )}
                >
                  • Use limited-time offers every 30 minutes
                </p>
                <p
                  className={cn(
                    theme === "dark"
                      ? "text-[var(--color-insights-gray-text-dark)]"
                      : "text-[var(--color-insights-gray-text-light)]",
                  )}
                >
                  • Interact with viewers at least every 2-3 minutes
                </p>
                <p
                  className={cn(
                    theme === "dark"
                      ? "text-[var(--color-insights-gray-text-dark)]"
                      : "text-[var(--color-insights-gray-text-light)]",
                  )}
                >
                  • Bundle slow-moving items with bestsellers
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Live;
