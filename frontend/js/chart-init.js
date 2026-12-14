document.addEventListener("DOMContentLoaded", async function () {
    var monthly = document.getElementById("monthlyChart");
    var category = document.getElementById("categoryChart");
    var popularTbody = document.getElementById("popular-resources-body");

    if (!monthly && !category && !popularTbody) return;

    try {
        var bookingRes = await apiGet("/reports/bookings");
        var resourceRes = await apiGet("/reports/resources");

        var bookingReport = bookingRes.data || {};
        var resourceReport = resourceRes.data || {};

        if (monthly) {
            var monthlyData = bookingReport.monthlyCounts || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
            new Chart(monthly, {
                type: "bar",
                data: {
                    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
                    datasets: [{
                        label: "Number of Bookings",
                        data: monthlyData,
                        backgroundColor: "#2563EB",
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { precision: 0 }
                        }
                    }
                }
            });
        }

        if (category) {
            var breakdown = resourceReport.categoryBreakdown || [];
            var catLabels = [];
            var catData = [];

            if (breakdown.length === 0) {
                catLabels = ["No Data"];
                catData = [1];
            } else {
                for (var c = 0; c < breakdown.length; c++) {
                    catLabels.push(breakdown[c]._id);
                    catData.push(breakdown[c].count);
                }
            }

            new Chart(category, {
                type: "doughnut",
                data: {
                    labels: catLabels,
                    datasets: [{
                        data: catData,
                        backgroundColor: [
                            "#2563EB",
                            "#22C55E",
                            "#F59E0B",
                            "#EF4444",
                            "#8B5CF6"
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    cutout: "60%",
                    plugins: {
                        legend: {
                            position: "bottom"
                        }
                    }
                }
            });
        }

        if (popularTbody) {
            var popular = resourceReport.popularResources || [];
            popularTbody.innerHTML = "";
            if (popular.length === 0) {
                popularTbody.innerHTML = '<tr><td colspan="3" class="text-center" style="color:#64748b;">No resource usage recorded yet.</td></tr>';
            } else {
                for (var i = 0; i < popular.length; i++) {
                    var r = popular[i];
                    var tr = document.createElement("tr");
                    tr.innerHTML =
                        "<td>" + r.name + "</td>" +
                        "<td>" + r.category + "</td>" +
                        "<td>" + r.bookingsThisMonth + " (" + r.utilizationPercent + "% utilization)</td>";
                    popularTbody.appendChild(tr);
                }
            }
        }
    } catch (error) {
        console.error("Reports load error:", error);
    }
});
