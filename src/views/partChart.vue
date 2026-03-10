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
			<div class="bottom-warpper"><span>{{locomotiveNum}}</span>车<span>{{gngx}}部件{{date1[0]}} - {{date1[1]}}</span>故障统计表</div>
			<div ref="chartColumn" class="chart-class"></div>
			<div class="bottom-warpper">总故障数：<span>{{totalFaults}}</span> 故障最高月份：<span>{{maxFaultMonth}}</span></div>
		</div>
		<div class="chart-wrapper" v-loading="loading2">
			<el-form ref="form" label-width="75px" size="mini" :inline="true">
				<el-form-item label="车辆选择">
					<el-input :value="locomotiveNum2" @focus="addTrain2" placeholder="请选择" readonly/>
				</el-form-item>
				<el-form-item label="日期">
					<el-date-picker
						type="monthrange"
						placeholder="选择日期"
						v-model="date2"
						range-separator="至"
						start-placeholder="开始日期"
						end-placeholder="结束日期"
						format="yyyy-MM"
						value-format="yyyy-MM"
					></el-date-picker>

				</el-form-item>
				<el-form-item>
					<el-button type="primary" @click="initCar()">生成</el-button>
					<el-button @click="reload2">清空</el-button>
				</el-form-item>
			</el-form>
			<div class="bottom-warpper"><span><!--{{locomotiveNum2}}--></span>车<span>{{date2[0]}} - {{date2[1]}}</span>故障统计表</div>
			<div ref="chartColumn2" class="chart-class"></div>
			<div class="bottom-warpper">总故障数：<span>{{total_faults}}</span> 故障最高系统：<span>{{max_fault_part}}</span></div>
		</div>
		<div class="title-line">
			<i class="el-icon-s-operation" style="color:#148cff;font-size:18px;margin-right:5px"></i>用车计划
		</div>
    <div class="table-wrapper">
			<div class="bottom-warpper table-title">高峰车</div>
			<el-table :data="tableData1"	style="width: 100%"	height="200" :header-cell-style="{background:'#F2F7FF'}">
				<el-table-column type="index" width="60" label="序号" align="center"></el-table-column>
				<el-table-column prop="carNo" label="车号" width="60" align="center"></el-table-column>
				<el-table-column prop="kilo" label="运营里程(km)" width="auto" align="center"></el-table-column>
				<el-table-column prop="km" label="目标里程(km)" width="auto" align="center"></el-table-column>
				<el-table-column prop="ckm" label="里程差值(km)" width="auto" align="center">
					<template slot-scope="scope">
						<span class="colorJump">{{scope.row.ckm}}</span>
					</template>
				</el-table-column>
			</el-table>
		</div>
		<div class="table-wrapper">
			<div class="bottom-warpper table-title">平峰车</div>
			<el-table :data="tableData2"	style="width: 100%"	height="200" :header-cell-style="{background:'#F2F7FF'}">
				<el-table-column type="index" width="60" label="序号" align="center"></el-table-column>
				<el-table-column prop="carNo" label="车号" width="60" align="center"></el-table-column>
				<el-table-column prop="kilo" label="运营里程(km)" width="auto" align="center"></el-table-column>
				<el-table-column prop="km" label="目标里程(km)" width="auto" align="center"></el-table-column>
				<el-table-column prop="ckm" label="里程差值(km)" width="auto" align="center">
					<template slot-scope="scope">
						<span class="colorJump">{{scope.row.ckm}}</span>
					</template>
				</el-table-column>

			</el-table>
		</div>
		<div class="table-wrapper">
			<div class="bottom-warpper table-title">停运车</div>
			<el-table :data="tableData3"	style="width: 100%"	height="200" :header-cell-style="{background:'#F2F7FF'}">
				<el-table-column type="index" width="60" label="序号" align="center"></el-table-column>
				<el-table-column prop="carNo" label="车号" width="60" align="center"></el-table-column>
				<el-table-column prop="bigReason" label="车辆状态" width="auto" align="center"></el-table-column>
				<el-table-column prop="detailReason" label="工单" width="auto" align="center"></el-table-column>
			</el-table>
		</div>
		<ProSelectTable
      :columns="column"
      :url="'/form/form/customDialog/v1/getListData?alias=lchdanxdhk&mapParam='"
      :visible="importMaiProcessVisible"
      @cancel="importMaiProcessVisible = false"
      :title="'请选择车辆'"
      :highlightCurrentRow="true"
			@change="getSelectDatas"
			:searchFormData="[]"
      ref="proSelectTable"
      :height="'42vh'"
    >
    </ProSelectTable>

		<ProSelectTable
      :columns="column"
      :url="'/form/form/customDialog/v1/getListData?alias=lchdxdhk&mapParam='"
      :visible="carShow"
      @cancel="carShow = false"
      :title="'请选择车辆'"
      :highlightCurrentRow="false"
      @submit="getCar"
			:searchFormData="[]"
      ref="proSelectTable"
      :height="'42vh'"
    >
    </ProSelectTable>

		<ProSelectTable
      :columns="columnPart"
      :url="'/form/form/customDialog/v1/getListData?alias=gxjgdanxdhk&mapParam='"
      :visible="partShow"
      @cancel="partShow = false"
      :title="'请选择部件'"
      :highlightCurrentRow="true"
      @change="addPartSave"
      :searchFormData="[]"
      ref="proSelectTable"
      :height="'42vh'"
    >
    </ProSelectTable>
		<!-- 数选择 -->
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
	name: "",
	components:{ProSelectTable,ProTree},
	data() {
		return {
			option: {},
			option2:{},
			chartColumn: null,
			chartColumn2:null,
			current: moment().format("YYYY-MM-DD"),
			date1:['',''],
			date2:['',''],
			loading: false,
			loading2:false,
			loading3:false,
			locomotiveNum:'',
			gngx:'',
			locomotiveNum2:'',
			startMonth:'',
			endMonth:'',
			maxFaultMonth:'',
			totalFaults:'',
			monthlyData:[],
			importMaiProcessVisible:false,
			total_faults:'',
			max_fault_part:'',
      part_statistics:[],
			column: [
        {
          label: "车号",
          prop: "f_vehicle_number",
          width: "auto"
        },
        {
          label: "车型名称",
          prop: "f_vehicle_model_name",
          width: "auto"
        }
      ],
			columnPart:[
				{
          label: "功能构型名称",
          prop: "f_name",
          width: "auto"
        },
				{
          label: "功能构型编码",
          prop: "f_code",
          width: "auto"
        },
			],
			carShow:false,
			partShow:false,
			tableData1:[
				{name:'0102',kilo:'1345km',km:'80万km',ckm:'10967km',time:'105h',mTime:'1205h',cTime:'1100h'},
				{name:'0304',kilo:'1235',km:'80万km',ckm:'8666km',time:'105h',mTime:'1205h',cTime:'1100h'},
			],
			tableData2:[],
			tableData3:[],
			treeShow:false
		};
	},
	watch:{

	},
	created() {},
	mounted() {
		this.getInit();
	},
	methods: {
		reload(){
			this.gngx = ''
			this.locomotiveNum = ''
			this.date1 = []
		},
		reload2(){
			this.locomotiveNum2 = ''
			this.date2 = []
		},
		addPart(){
			// this.partShow = true;
			this.$refs.proTree.open()
		},
		changetree(val){
			console.log("val",val);
			this.gngx = val.F_name;
			this.initPart()
		},
		addTrain(){
			this.importMaiProcessVisible = true;
		},
		addTrain2(){
			this.carShow = true;
		},
		getSelectDatas(dataList) {
      console.log('============>data',dataList);
			this.locomotiveNum = dataList.f_vehicle_number;
			this.initPart()
    },
		getCar(selectedRows){
			if (selectedRows && selectedRows.length > 0) {
				// 提取车辆编号
				this.locomotiveNum2 = selectedRows.map(item => item.f_vehicle_number).join(',');
			}
			this.initCar()
		},
    addPartSave(dataList){
			this.gngx = dataList.f_name;
			this.initPart()
		},
		getInit() {
			this.initPart()
			this.initCar();
			// 获取列车信息
			this.getCarList()

		},
		getCarList(){
			this.loading3 = true;
			$http({
				url: "/magic/api/platform/train/getCheliangPaiCheng",
				method: "get"
			}).then(res => {
				this.loading3 = false;
				if (res.code == 1) {
          // 处理数据
          console.log("处理数据",res.data[1]);
					let result = res.data[1];
					let assignments = result.assignments
					let newMileages = result.newMileages
					let unavailableTrainReasons = result.unavailableTrainReasons
					let list = []
					Object.keys(assignments).forEach(key=>{
						list.push({
							carNo:key,
							kilo:newMileages[key],
							km:'80万',
							type:assignments[key],
							ckm:800000-newMileages[key]
						})
					})
					console.log("list",list);
					this.tableData1 = list.filter(item=>{
						return item.type == '高峰车'
					})
					this.tableData2 = list.filter(item=>{
						return item.type == '平峰车'
					})
					this.tableData3 = list.filter(item=>{
						return item.type == '停运'
					})
					this.tableData3.forEach(item1=>{
						unavailableTrainReasons.forEach(item2=>{
							if(item1.carNo == item2.chehao){
								item1.bigReason = item2.bigReason
								item1.detailReason = item2.detailReason
							}
						})
					})
					console.log("停运",this.tableData3);

				} else {
					this.$message.error(res.message);
				}
			});
		},
		initPart() {
			if(!(this.gngx)){
				this.$message.warning('请选择部件')
				return;
			}
      if(!this.locomotiveNum){
				this.$message.warning('请选择车号')
				return;
			}
			this.loading = true;
			$http({
				url: "/magic/api/platform/fault/statisticsFaultCountByTrainAndParts?locomotiveNum=" + this.locomotiveNum+'&gngx='+this.gngx+'&startMonth='+this.date1[0]+'&endMonth='+this.date1[1],
				method: "get"
			}).then(res => {
				this.loading = false;
				if (res.code == 1) {
          // 处理数据
          this.maxFaultMonth = res.data.maxFaultMonth
					this.totalFaults = res.data.totalFaults
					this.monthlyData = res.data.monthlyData
					this.chartColumn = ECharts.init(this.$refs.chartColumn);
					this.setOption();
					this.chartColumn.setOption(this.option);
				} else {
					this.$message.error(res.message);
				}
			});
		},
		initCar(){
			if(!this.locomotiveNum2){
				this.$message.warning('请选择车号')
				return;
			}
			this.loading2 = true;
			$http({
				url: "/magic/api/platform/fault/statisticsFaultCountByTrain?locomotiveNum=" + this.locomotiveNum2+'&startMonth='+this.date2[0]+'&endMonth='+this.date2[1],
				method: "get"
			}).then(res => {
				this.loading2 = false;
				if (res.code == 1) {
          // 处理数据
          this.max_fault_part = res.data.max_fault_part
					this.total_faults = res.data.total_faults
					this.part_statistics = res.data.part_statistics
					this.chartColumn2 = ECharts.init(this.$refs.chartColumn2);
					this.setOption2();
					this.chartColumn2.setOption(this.option2);
				} else {
					this.$message.error(res.message);
				}
			});
		},

		setOption() {
			this.option = {
				tooltip: {
					trigger: "axis"
				},

				legend: {
					show: false
					// data: ["Evaporation", "故障数"]
				},
				xAxis: [
					{
						name: "月份",
						nameLocation: "start",
						type: "category",
						data: this.monthlyData.map(item=>item.month),
						axisPointer: {
							type: "shadow"
						},
						// axisLabel: {
						// 	interval: 0, // 保证所有标签都显示
						// }
					}
				],
				grid: {
          left: "4%",
          top: "5%",
					bottom:'4%',
          containLabel: true
        },
				yAxis: [
					{
						show: false
					},
					{
						type: "value",
						name: "故障数",
						axisLabel: {
							formatter: "{value}"
						},
						minInterval:1,
						axisTick: {
							show: false
						},
						splitLine: {
							show: true,
							lineStyle: {
								type: "dashed"
							}
						}
					}
				],
				series: [
					{
						name: "柱状图故障数量",
						type: "bar",
						barWidth: "20",
						min:1,
						color: "#4F81BD",
						tooltip: {
							valueFormatter: function(value) {
								return value + " ml";
							}
						},
						label: {
							show: true,
							color: "#000",
							position: "top"
						},
						data: this.monthlyData.map(item=>item.fault_count)
					},
					{
						name: "折线图故障数量",
						type: "line",
						yAxisIndex: 1,
						color: "#BE4B48",
						tooltip: {
							valueFormatter: function(value) {
								return value + " °C";
							}
						},
						data: this.monthlyData.map(item=>item.fault_count)
					}
				]
			};
		},
		setOption2(){
			this.option2={
				 tooltip: {
					trigger: 'axis',
				},
				legend: {show:false},
				xAxis: {
					type: 'value',
					minInterval:1,
					splitLine: {
							show: true,
							lineStyle: {
								type: "dashed"
							}
						}
				},
				grid: {
          left: "4%",
          top: "5%",
					bottom:'4%',
          containLabel: true
        },
				yAxis: {
					type: 'category',
					axisLabel: {
							interval: 0, // 保证所有标签都显示
						// 	formatter : function(params){
            //        var newParamsName = "";// 最终拼接成的字符串
						// 	var paramsNameNumber = params.length;// 实际标签的个数
						// 	var provideNumber = 4;// 每行能显示的字的个数
						// 	var rowNumber = Math.ceil(paramsNameNumber / provideNumber);// 换行的话，需要显示几行，向上取整
						// 	/**
						// 	 * 判断标签的个数是否大于规定的个数， 如果大于，则进行换行处理 如果不大于，即等于或小于，就返回原标签
						// 	 */
						// 	// 条件等同于rowNumber>1
						// 	if (paramsNameNumber > provideNumber) {
						// 			/** 循环每一行,p表示行 */
						// 			for (var p = 0; p < rowNumber; p++) {
						// 					var tempStr = "";// 表示每一次截取的字符串
						// 					var start = p * provideNumber;// 开始截取的位置
						// 					var end = start + provideNumber;// 结束截取的位置
						// 					// 此处特殊处理最后一行的索引值
						// 					if (p == rowNumber - 1) {
						// 							// 最后一次不换行
						// 							tempStr = params.substring(start, paramsNameNumber);
						// 					} else {
						// 							// 每一次拼接字符串并换行
						// 							tempStr = params.substring(start, end) + "\n";
						// 					}
						// 					newParamsName += tempStr;// 最终拼成的字符串
						// 			}

						// 	} else {
						// 			// 将旧标签的值赋给新标签
						// 			newParamsName = params;
						// 	}
						// 	//将最终的字符串返回
						// 	return newParamsName
						// }
					},
					data: this.part_statistics.map(item=>item.part_name)
				},
				series: [
					{
						name: '故障数量',
						type: 'bar',
						barWidth:'auto',
						color: "#4F81BD",
						label: {
							show: true,
							position:'right',
							color: "#000",
						},

						data: this.part_statistics.map(item=>item.fault_count)
					},
				]
			}
		},

	}
};
</script>
<style lang="scss" scoped>
.main-wrapper{
	width: 100%;
	// height: 1000px;
	height:100%;
	display:flex;
	background: #fff;
	flex-wrap:wrap;
}
.title-line {
	width:100%;
	padding: 0 20px;
	font-weight: bold;
	display: flex;
	align-items: center;
	font-size: 16px;
}
.chart-wrapper {
	width: 600px;
	padding: 20px;
	margin:0 auto;


}
.colorJump {
		color: #148cff;

	}
.chart-class {
	width: 580px;
	height: 300px;
	margin: 0 auto;
}
.table-wrapper{
	width:100%;
  display:flex;
	padding:20px;
	.table-title{
		margin-right:20px
	}
}
.bottom-warpper{
	font-size:16px;
	font-weight:bold;
	span{
		font-size:20px;
		color:#BE4B48
	}
}
</style>
