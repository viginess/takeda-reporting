import { motion } from "framer-motion";
import { Box, Card, Flex, HStack, SimpleGrid, Skeleton, Text, VStack } from "@chakra-ui/react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const PIE_COLORS = ["#CE0037", "#f59e0b", "#10b981", "#64748b"];
const AREA_COLORS = { Patient: "#CE0037", HCP: "#E31C5F", Family: "#f59e0b" };

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <Box bg="#1e293b" border="1px solid" borderColor="#334155" borderRadius="md" p={3} shadow="md">
      <Text color="#94a3b8" fontSize="sm" mb={1}>{label}</Text>
      {payload.map((p: any) => (
        <Text key={p.dataKey} color={p.color} fontSize="sm" fontWeight="semibold" m={0}>
          {p.dataKey}: {p.value}
        </Text>
      ))}
    </Box>
  );
};

interface DashboardChartsProps {
  monthlyVolume: any[];
  statusDistribution: any[];
  areaLoading: boolean;
  pieLoading: boolean;
  isMounting: boolean;
}

export function DashboardCharts({
  monthlyVolume,
  statusDistribution,
  areaLoading,
  pieLoading,
  isMounting,
}: DashboardChartsProps) {
  return (
    <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={5} mb={6}>
      <Card
        as={motion.div}
        {...({} as any)}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        borderRadius="2xl"
        variant="outline"
        boxShadow="sm"
        overflow="hidden"
      >
        <Flex direction={{ base: "column", sm: "row" }} p={4} px={5} borderBottom="1px solid" borderColor="#f1f5f9" justify="space-between" align={{ base: "flex-start", sm: "center" }} gap={2}>
          <Text fontWeight="bold" fontSize="sm" color="#0f172a">Monthly Reports by Form</Text>
          <HStack spacing={3}>
            {Object.entries(AREA_COLORS).map(([key, color]) => (
              <Flex key={key} align="center" gap={1} fontSize="xs" color="#64748b">
                <Box w="8px" h="8px" borderRadius="full" bg={color} />
                {key}
              </Flex>
            ))}
          </HStack>
        </Flex>
        <Box p={4} pb={2}>
          {areaLoading || isMounting ? (
            <Skeleton h="240px" borderRadius="xl" />
          ) : (
            <Box h="240px" w="100%" minW={0} minH={240}>
              <ResponsiveContainer width="100%" height="100%" minHeight={240}>
                <AreaChart data={monthlyVolume} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    {Object.entries(AREA_COLORS).map(([key, color]) => (
                      <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={color} stopOpacity={0.25} />
                        <stop offset="95%" stopColor={color} stopOpacity={0} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  {Object.entries(AREA_COLORS).map(([key, color]) => (
                    <Area key={key} type="monotone" dataKey={key} stroke={color} fill={`url(#grad-${key})`} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: color }} />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          )}
        </Box>
      </Card>

      <Card
        as={motion.div}
        {...({} as any)}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        borderRadius="2xl"
        variant="outline"
        boxShadow="sm"
        overflow="hidden"
      >
        <Box p={4} px={5} borderBottom="1px solid" borderColor="#f1f5f9">
          <Text fontWeight="bold" fontSize="sm" color="#0f172a">Report Status Distribution</Text>
        </Box>
        <Flex direction={{ base: "column", md: "row" }} p={4} align="center" gap={6}>
          <Box w={{ base: "100%", md: "45%" }} h="200px" minW={0} minH={200}>
            {pieLoading || isMounting ? (
              <Skeleton h="160px" w="160px" borderRadius="full" m="auto" />
            ) : (
              <ResponsiveContainer width="100%" height="100%" minHeight={200}>
                <PieChart>
                  <Pie data={statusDistribution} dataKey="value" nameKey="name" outerRadius={80} innerRadius={46} paddingAngle={3} cx="50%" cy="50%">
                    {statusDistribution.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="none" />)}
                  </Pie>
                  <Tooltip formatter={(v: any, n: any) => [v, n]} contentStyle={{ borderRadius: 10, border: "1px solid #e2e8f0", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Box>
          <VStack flex={1} align="stretch" spacing={3} w="full">
            {statusDistribution.map((d: any, i: number) => {
              const total = statusDistribution.reduce((s: number, r: any) => s + (r.value || 0), 0);
              const pct = total > 0 ? Math.round(((d.value || 0) / total) * 100) : 0;
              return (
                <Box key={d.name}>
                  <Flex justify="space-between" mb={1}>
                    <Flex align="center" gap={2} fontSize="xs" color="#334155" fontWeight="medium">
                      <Box w="9px" h="9px" borderRadius="full" bg={PIE_COLORS[i % PIE_COLORS.length]} />
                      {d.name}
                    </Flex>
                    <Text fontSize="xs" fontWeight="bold" color="#0f172a">
                      {d.value} <Text as="span" color="#94a3b8" fontWeight="normal">({pct}%)</Text>
                    </Text>
                  </Flex>
                  <Box h="5px" bg="#f1f5f9" borderRadius="full" overflow="hidden">
                    <Box
                      as={motion.div}
                      {...({} as any)}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.6 + i * 0.1, duration: 0.6 }}
                      h="100%"
                      bg={PIE_COLORS[i % PIE_COLORS.length]}
                      borderRadius="full"
                    />
                  </Box>
                </Box>
              );
            })}
          </VStack>
        </Flex>
      </Card>
    </SimpleGrid>
  );
}
