<template>
    <div class="main-wrapper">
        <div class="chart-wrapper" v-loading="loading">
            <el-form ref="form" label-width="75px" size="mini" :inline="true">
                <el-form-item label="部件名称">
                    <el-input :value="gngx" @focus="addPart" placeholder="请选择" readonly/>
                </el-form-item>
                
                <el-form-item label="车辆选择">
                    <el-input :value="locomotiveNum" @focus="addTrain" placeholder="请选择" readonly/>
                </el-form-item>

                <el-form-item label="日期">
                    <el-date-picker
                        type="monthrange"
                        placeholder="选择日期"
                        v-model="date1"
                        range-separator="至"
                        start-placeholder="开始日期"
                        end-placeholder="结束日期"
                        format="yyyy-MM"
                        value-format="yyyy-MM"
                    ></el-date-picker>
                </el-form-item>
                
                <el-form-item>
                    <el-button type="primary" @click="initPart()">生成</el-button>
                    <el-button @click="reload">清空</el-button>
                </el-form-item>
            </el-form>
            
            <div class="bottom-warpper">
                <span>{{gngx}}</span>部件 
                <span>{{date1[0]}} 至 {{date1[1]}}</span> 
                各车故障对比统计
            </div>

            <div ref="chartColumn" class="chart-class"></div>

            <div class="bottom-warpper">
                总故障数：<span>{{totalFaults}}</span> 
                故障最高车号：<span>{{maxFaultTrain}}</span>
            </div>
        </div>

        <ProSelectTable
            :columns="column"
            :url="'/form/form/customDialog/v1/getListData?alias=lchdanxdhk&mapParam='"
            :visible="importMaiProcessVisible"
            @cancel="importMaiProcessVisible = false"
            :title="'请选择车辆'"
            :highlightCurrentRow="false"
            @submit="getSelectDatas"
            :searchFormData="[]"
            ref="proSelectTable"
            :height="'42vh'"
        >
        </ProSelectTable>

        <ProTree
            :url="'/form/form/customDialog/v1/getTreeData?alias=gnjgsbm&mapParam='"
            :title="'请选择部件'"
            @change="changetree"
            :searchFormData="[]"
            ref="proTree"
            :height="'42vh'"
        >
        </ProTree>
    </div>
</template>

<script>
import $http from "@/request";
import * as ECharts from "echarts";
import moment from "moment";
import ProSelectTable from "@/components/ProSelectTable";
import ProTree from '@/components/ProTree'

export default {
    name: "FaultStatisticsMultiCar",
    components: { ProSelectTable, ProTree },
    data() {
        return {
            // 图表实例
            chartColumn: null,
            option: {},
            loading: false,

            // 筛选条件
            date1: ['', ''], // [开始月份, 结束月份]
            locomotiveNum: '', // "0101,0102"
            gngx: '', // 部件名称

            // 数据结果
            totalFaults: 0,
            maxFaultTrain: '-', // 修改变量名：最高故障车号
            trainData: [],      // 修改变量名：不再是 monthlyData，而是车辆列表数据

            // 弹窗控制
            importMaiProcessVisible: false,

            // 表格配置
            column: [
                { label: "车号", prop: "f_vehicle_number", width: "auto" },
                { label: "车型名称", prop: "f_vehicle_model_name", width: "auto" }
            ],
        };
    },
    mounted() {
        this.getInit();
    },
    methods: {
        getInit() {
            // 页面初始化时可尝试加载，或者等待用户操作
            this.initPart(); 
        },

        reload() {
            this.gngx = '';
            this.locomotiveNum = '';
            this.date1 = [];
            if(this.chartColumn) {
                this.chartColumn.clear();
            }
            this.totalFaults = 0;
            this.maxFaultTrain = '-';
        },

        // --- 车辆多选 ---
        addTrain() {
            this.importMaiProcessVisible = true;
        },
        getSelectDatas(selectedRows) {
            console.log('选中的车辆:', selectedRows);
            if (selectedRows && selectedRows.length > 0) {
                this.locomotiveNum = selectedRows.map(item => item.f_vehicle_number).join(',');
            } else {
                this.locomotiveNum = '';
            }
            this.initPart();
        },

        // --- 部件选择 ---
        addPart() {
            this.$refs.proTree.open();
        },
        changetree(val) {
            this.gngx = val.F_name;
            this.initPart();
        },

        // --- 核心数据请求 ---
        initPart() {
            // 简单校验
            if (!this.gngx) { 
                if(this.locomotiveNum) this.$message.warning('请选择部件');
                return; 
            }
            if (!this.locomotiveNum) {
                this.$message.warning('请选择车辆');
                return;
            }

            this.loading = true;

            $http({
                url: "/magic/api/platform/fault/statisticsFaultCountByTrainAndParts_copy",
                method: "get",
                params: {
                    locomotiveNum: this.locomotiveNum,
                    gngx: this.gngx,
                    startMonth: this.date1[0],
                    endMonth: this.date1[1]
                }
            }).then(res => {
                this.loading = false;
                if (res.code == 1) {
                    // --- 获取后端返回的新结构 ---
                    this.maxFaultTrain = res.data.maxFaultTrain; // 对应后端新字段
                    this.totalFaults = res.data.totalFaults;
                    this.trainData = res.data.trainData; // 对应后端新列表字段

                    // 渲染图表
                    if (!this.chartColumn) {
                        this.chartColumn = ECharts.init(this.$refs.chartColumn);
                    }
                    this.setOption();
                    this.chartColumn.setOption(this.option);
                } else {
                    this.$message.error(res.message);
                }
            }).catch(() => {
                this.loading = false;
                this.$message.error("数据请求失败");
            });
        },

        // --- 图表配置 (核心修改点) ---
        setOption() {
            // 提取 X 轴数据（车号）和 Series 数据（故障数）
            const xData = this.trainData.map(item => item.trainNo);
            const seriesData = this.trainData.map(item => item.fault_count);

            this.option = {
                tooltip: {
                    trigger: "axis",
                    // 格式化提示框：显示 "0101车: 5次"
                    formatter: '{b}车 <br/> 故障数: {c}'
                },
                legend: {
                    show: true,
                    data: ['故障数量']
                },
                grid: {
                    left: "4%",
                    top: "10%", // 留出一点空间给 Legend
                    bottom: '4%',
                    containLabel: true
                },
                xAxis: [
                    {
                        name: "车号",
                        nameLocation: "end", // 放在最后好看一点
                        type: "category",
                        data: xData, // 【修改点】这里现在是车号数组
                        axisPointer: { type: "shadow" },
                        axisLabel: {
                            interval: 0, // 强制显示所有车号，防止拥挤隐藏
                            rotate: xData.length > 10 ? 45 : 0 // 如果车选多了，倾斜显示
                        }
                    }
                ],
                yAxis: [
                    {
                        type: "value",
                        name: "故障数",
                        minInterval: 1, // 保证是整数刻度
                        splitLine: {
                            show: true,
                            lineStyle: { type: "dashed" }
                        }
                    }
                ],
                series: [
                    {
                        name: "故障数量",
                        type: "bar",
                        barWidth: "30", // 稍微宽一点
                        color: "#4F81BD",
                        label: {
                            show: true,
                            position: "top",
                            color: "#000"
                        },
                        data: seriesData // 【修改点】这里是对应车号的故障数
                    },
                    // 如果你不需要折线图对比，可以把下面这个 line 删掉。
                    // 通常横坐标是“类别”（如车号）时，画折线图意义不大，建议只保留柱状图。
                    // 如果非要保留，代码如下：
                    {
                        name: "趋势",
                        type: "line",
                        smooth: true, // 平滑曲线
                        itemStyle: { color: "#BE4B48" },
                        data: seriesData
                    }
                ]
            };
        },
    }
};
</script>

<style lang="scss" scoped>
.main-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    background: #fff;
    flex-wrap: wrap;
}

.chart-wrapper {
    width: 800px; /* 稍微加宽一点，因为横向展示多辆车需要空间 */
    padding: 20px;
    margin: 0 auto;
}

.chart-class {
    width: 100%;
    height: 400px; /* 加高一点，视觉效果更好 */
    margin: 0 auto;
}

.bottom-warpper {
    font-size: 16px;
    font-weight: bold;
    margin-top: 15px;
    margin-bottom: 10px;
    text-align: center;

    span {
        font-size: 20px;
        color: #BE4B48;
        margin: 0 5px;
    }
}
</style>