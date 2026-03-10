<template>
	<div class="chart-wrapper" v-loading="loading">
		<div class="title">
			<i class="el-icon-s-tools" style="color:#1890FF;font-size:18px;margin-right:5px"></i>检修工单状态
			<span class="colorJump" @click="jump">查看全部</span>
		</div>
		<div ref="chartColumn" class="chart-class"></div>
		<div class="table-wrapper">
			<div class="table-item" v-for="(item,index) in tableData" :key="index">
				<div class="table-span" :style="{background: colors[item.status]}"></div>
				<div class="table-main">
					<div class="name">
						{{item.F_order_content}}
						<span :style="{color: colors[item.status]}">{{statusName[item.status]}}</span>
					</div>
					<div class="code">工作编号：{{item.F_order_code}}</div>
					<el-progress :percentage="item.percentage" :color="colors[item.status]" :show-text="false"></el-progress>
					<div class="bizhi">
						{{ item.F_order_finsh_num }}/{{ item.F_order_all_num }}
					</div>
				</div>
			</div>
		</div>
	</div>
</template>
<script>
import $http from "@/request";
import * as ECharts from "echarts";
import moment from "moment";
export default {
	name:"",
	data(){
		return {
			option: {},
			chartColumn:null,
			current:moment().format('YYYY-MM-DD'),
			orderNum:"",
			orderColor:'#ff4d4f',
			// colors:['#1890FF','#52c41a','#FAAD14'],
			// statusName:['待处理','已完成','进行中'],
			colors:['#ff4d4f','#52c41a'],
			statusName:['未完成','已完成'],
			tableData:[],
			chartData:[
				{name:'未完成',value:0},
				{name:'已完成',value:0}
			],
			loading:false,

		}
	},
	created(){

	},
	mounted(){
		this.getInit()
	},
	methods:{
		jump(){
			// https://frp-oil.com:26163/fvue/v-falutWork/template/preview/clgzxbd
			let token = JSON.parse(sessionStorage.getItem("currentUser")).token;
        // 这是跳到详情页面
        // let url = '/produce/workOrder/edit/'+row.id;
        let url = 'http://10.3.155.82:8769/fvue/jxywglpt/rw/template/preview/gdjh';

        if (url.indexOf('?') == -1) {
						url = url + '?token=' + token;
        } else {
            url = url + '&token=' + token;
        }
        // 现在改成跳到列表页面 把单号带到查询条件里查出来

        window.open(url, '_blank');
		},

		getInit(){
			this.loading = true;
			$http({
				url: "/magic/api/platform/fault/countOrderPlan?ctime="+this.current,
				method: "get",
			}).then((res) => {
				this.loading = false;
				if (res.code === 1) {
					this.chartData.forEach(item1 => {
						res.data[0].forEach(item2=>{
							if(item1.name == item2.statusStr){
								item1.value = item2.sums
							}
						})
					});
					this.orderNum = this.chartData[0].value+this.chartData[1].value
					// let filter = this.chartData.filter(item=>{
					// 	return item.name == '未完成'
					// })
					// if(filter.length>0){
					// 	this.orderNum = filter[0].value;
					// }
					this.tableData = res.data[1].map(item=>{
						item.percentage = (item.F_order_finsh_num/item.F_order_all_num)*100
						item.status = item.F_order_finsh_num==item.F_order_all_num?'1':'0'
						return item;
					});


					console.log(this.tableData);
					this.initChart()

				} else {
					this.$message.error(res.message);
				}
			});
		},
		initChart() {
      this.chartColumn = ECharts.init(this.$refs.chartColumn);
      this.setOption();
      this.chartColumn.setOption(this.option);
			// this.chartColumn.on('click',params=> {
			// 	console.log("111",params);
			// 	this.orderNum = params.value;
			// 	this.orderColor = params.color;
			// 	this.setOption();
      //   this.chartColumn.setOption(this.option);
			// });
    },

		setOption() {
      this.option = {
        tooltip: {
					trigger: 'item'
				},
				title: {
					text: this.current+'\n工单数量',
					subtext: this.orderNum,
					left: 'center',
					top:'center',
					textStyle:{
						fontSize:14,
					},
					subtextStyle:{
						fontSize:20,
						color:this.orderColor,
						fontWeight:'bold'
					}
				},
				grid: {
          left: "4%",
          right: "5%",
          containLabel: true
        },
				legend: {
					left: 'center',
					top:"bottom"
				},
        label: {
					show: false,
					position: 'center'
				},
				emphasis: {
					label: {
						show: true,
						fontSize: 40,
						fontWeight: 'bold',
						formatter: "{a} : {c} ({d}%)"
					}
				},
				series: [
					{
						name: '当日工单数量',
						type: 'pie',
						radius: ['50%', '70%'],
						avoidLabelOverlap: false,
						label: {
							show: false,
							position: 'center'
						},
						color:this.colors,

						data: this.chartData
					}
				]
      };
    },
	}
}
</script>
<style lang="scss" scoped>
.chart-wrapper{
	width:calc(100% - 40px);
	//width:500px;
	height:800px;
	padding:20px;
	background:#fff;
	.title{
		font-weight:bold;
		display:flex;
		align-items: center;
		font-size:16px;
		position:relative;
	}
	.colorJump{
		color:#148cff;
		position: absolute;
		right:0px;
		cursor: pointer;
	}
}
.chart-class{
	width:450px;
	height:250px;
	margin:0 auto;
}
.table-wrapper{
	width:100%;
	max-height:550px;
	overflow-y:auto;
	.table-item{
		display:flex;
		width:100%;
		margin:10px 0;
	}
	.table-span{
		width:5px;
	}
	.table-main{
		width:calc(100% - 5px);
		padding:10px;
		font-size:14px;
		color:#6E6D68;
		position: relative;
		.name{
			width:100%;
			font-size:16px;
			color:#333;
			display:flex;
			justify-content: space-between;
      align-items: center;
			span{
				font-size:16px;
			}
		}
		.code{
			margin:5px 0;
		}
		.desc{
			padding:5px;
			background:#F5F7FA;

		}
		.bizhi{
			position: absolute;
			right:20px;
			bottom:20px;
		}
	}
}
</style>

