import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ChartDataPoint } from '@/types'

interface HealthMetricsChartProps {
  data: ChartDataPoint[]
}

export function HealthMetricsChart({ data }: HealthMetricsChartProps) {
  const chartData = data.map(item => ({
    name: item.parameter,
    value: item.value,
    normalMin: item.normalMin,
    normalMax: item.normalMax,
    unit: item.unit
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Health Metrics Visualization</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload
                  return (
                    <div className="bg-white p-3 border rounded shadow-lg">
                      <p className="font-semibold">{data.name}</p>
                      <p className="text-sm">Value: {data.value} {data.unit}</p>
                      <p className="text-sm text-green-600">
                        Normal: {data.normalMin} - {data.normalMax} {data.unit}
                      </p>
                    </div>
                  )
                }
                return null
              }}
            />
            <Legend />
            <Bar dataKey="value" fill="#3b82f6" name="Your Value" />
            <Bar dataKey="normalMin" fill="#10b981" name="Normal Min" />
            <Bar dataKey="normalMax" fill="#10b981" name="Normal Max" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
