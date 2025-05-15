# API Requirements for Vehicle Reports Feature

## Overview
The Vehicle Reports tab requires several API endpoints to provide real-time data about vehicle bookings, revenue, and utilization metrics. The following endpoints should be implemented on the backend to support the reports functionality.

## Required Endpoints

### 1. Vehicle Booking Statistics
**Endpoint:** `GET /api/v1/vehicle-booking/statistics/{vehicleId}`

**Query Parameters:**
- `startDate` (optional): Filter statistics from this date (format: YYYY-MM-DD)
- `endDate` (optional): Filter statistics to this date (format: YYYY-MM-DD)

**Response:**
```json
{
  "totalBookings": 24,
  "totalBookingDays": 87,
  "totalRevenue": 5430.50,
  "utilizationRate": 48.3,
  "averageBookingDuration": 3.6,
  "monthlyData": [
    {
      "month": "Jan",
      "year": 2024,
      "bookingDays": 15,
      "revenue": 950.00,
      "utilizationRate": 48.4,
      "bookingCount": 5
    },
    // Additional months...
  ]
}
```

### 2. Vehicle Revenue Breakdown
**Endpoint:** `GET /api/v1/vehicle-booking/revenue/{vehicleId}`

**Query Parameters:**
- `startDate` (optional): Filter revenue from this date (format: YYYY-MM-DD)
- `endDate` (optional): Filter revenue to this date (format: YYYY-MM-DD)
- `groupBy` (optional): Group results by 'day', 'week', 'month', or 'year' (default: 'month')

**Response:**
```json
{
  "totalRevenue": 5430.50,
  "breakdown": [
    {
      "period": "Jan 2024",
      "baseRental": 850.00,
      "additionalCharges": 100.00,
      "total": 950.00
    },
    // Additional periods...
  ]
}
```

### 3. Vehicle Availability Calendar
**Endpoint:** `GET /api/v1/vehicle/{vehicleId}/availability`

**Query Parameters:**
- `startDate` (optional): Start date for availability check (format: YYYY-MM-DD)
- `endDate` (optional): End date for availability check (format: YYYY-MM-DD)

**Response:**
```json
{
  "availabilityByDate": [
    {
      "date": "2024-01-01",
      "available": false,
      "bookingId": "booking123"
    },
    {
      "date": "2024-01-02",
      "available": false,
      "bookingId": "booking123"
    },
    {
      "date": "2024-01-03",
      "available": true,
      "bookingId": null
    },
    // Additional dates...
  ]
}
```

## Implementation Notes

1. **Data Aggregation**: The backend should aggregate booking data to calculate metrics like utilization rate (days booked / total available days) and average booking duration.

2. **Caching Strategy**: Consider implementing caching for these endpoints as report data doesn't change frequently and can be resource-intensive to calculate.

3. **Pagination**: For endpoints that might return large datasets, implement pagination with parameters like `page` and `size`.

4. **Security**: Ensure proper authorization checks so that only users with appropriate permissions can access vehicle statistics.

5. **Performance**: Optimize database queries to handle potentially large datasets efficiently, especially when calculating aggregated metrics over long time periods.

## Integration with Frontend

The frontend vehicle reports component will need to:

1. Call these endpoints when the reports tab is loaded
2. Update the charts and metrics based on the returned data
3. Apply date filters and refresh the data when filters are changed
4. Handle loading states and error conditions appropriately

The current implementation uses mock data that should be replaced with actual API calls once these endpoints are available.
