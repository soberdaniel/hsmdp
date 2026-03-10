<template>
	<div class="chart-wrapper" v-loading="loading">
		<div class="title">
			<i class="el-icon-warning" style="color:#ff4d4f;font-size:18px;margin-right:5px" @click="jump2"></i>故障工单状态
			<span class="colorJump" @click="jump">查看全部</span>
		</div>
		<div ref="chartColumn" class="chart-class"></div>
		<div class="table-wrapper">
			<div class="table-item" v-for="(item,index) in tableData" :key="index">
				<div class="table-span" :style="{background: colors[item.status]}"></div>
				<div class="table-main">
					<div class="name">
						{{item.F_specialized_system+'故障'}}
						<span :style="{color: colors[item.status]}">{{item.F_wxz}}</span>
					</div>
					<div class="code">故障处理人：{{item.F_team_operation_name}}</div>
					<div class="code">车型：{{item.F_vhicle_model}}</div>
					<div class="code">车号：{{item.F_locomotive_num}}</div>
					<div class="code">故障等级：{{item.F_fault_level}}</div>
					<div class="desc">故障描述：{{item.F_gzms}}</div>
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
			colors:['#ff4d4f','#148cff','#52c41a'],
			statusName:['未开始','进行中','已完成'],
			tableData:[],
			chartData:[
				{name:'未开始',value:0},
				{name:'进行中',value:0},
				{name:'已完成',value:0}
			],
			loading:false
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
        let url = 'http://10.3.155.82:8769/fvue/v-falutWork/template/preview/clgzxbd';

        if (url.indexOf('?') == -1) {
            url = url + '?token=' + token;
        } else {
            url = url + '&token=' + token;
        }
        // 现在改成跳到列表页面 把单号带到查询条件里查出来
        window.open(url, '_blank');
		},
		jump2(){
			  let token = JSON.parse(sessionStorage.getItem("currentUser")).token;
        // 这是跳到详情页面
        let url = 'https://frp-oil.com:26163/fvue/v-falutWork/template/preview/clgzxbd';


        if (!url.toLowerCase().startsWith('http')) {
            url = window.context.front + url;
        }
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
				url: "/magic/api/platform/fault/countFaul?ctime="+this.current,
				method: "get",
			}).then((res) => {
				this.loading = false;
				if (res.code === 1) {
					this.chartData.forEach(item1 => {
						res.data[0].forEach(item2=>{
							if(item1.name == item2.F_wxz){
								item1.value = item2.sums
							}
						})
					});
					this.orderNum = this.chartData[0].value+this.chartData[1].value+this.chartData[2].value;
					// let filter = this.chartData.filter(item=>{
					// 	return item.name == '未开始'
					// })
					// if(filter.length>0){
					// 	this.orderNum = filter[0].value;
					// }
					this.tableData = res.data[1].map(item=>{
						item.status = this.statusName.indexOf(item.F_wxz)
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
	}
}
</style>

