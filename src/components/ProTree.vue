<template>
	<el-dialog
	  v-if="visible"
		:visible="visible"
    :title="title"
    :width="width"
    @close="cancel"
    :modal="modal"
    :close-on-click-modal="false"
    :append-to-body="appendToBody"
    custom-class="proSelectTableDialog"
    :top="'6vh'"
  >
		<div class="container" v-loading="loading">
			<el-tree :data="data" :props="defaultProps" @node-click="handleNodeClick" lazy :load="loadNode" :highlight-current="true"></el-tree>

		</div>
		<div slot="footer" class="dialog-footer" v-if="isNeedSaveButton">
      <el-button type="primary" @click="onSubmit" :loading="materialLoading">确 定</el-button>
      <el-button @click="cancel">取 消</el-button>
    </div>
	</el-dialog>
</template>
<script>
import $http from "@/request";
import * as ECharts from "echarts";
import moment from "moment";
export default {
	name:"",
	props:{
    //表格请求地址
    url: {
      type: String
    },
    //表格项
    columns: {
      type: Array
    },
    title: {
      type: String,
      default: "请选择"
    },
		 width: {
      type: String,
      default: "500px"
    },
    height: {
      type: String,
      default: "49vh"
    },
    appendToBody: {
      type: Boolean,
      default: true
    },
		 modal: {
      type: Boolean,
      default: true
    },
		// 单选知否需要保存按钮
    isNeedSaveButton: {
      type: Boolean,
      default: true
    },


	},
	data(){
		return {
			option: {},
			visible:false,
			loading:false,
			materialLoading:false,
			data:[],
			defaultProps: {
				children: 'children',
				label: 'F_name'
			},
      treeData:[],//总数据源
			currentNode:null
		}
	},
	created(){

	},
	mounted(){

	},
	methods:{
		open(){
			this.visible = true;

		},


		// 数组转树结构
     buildTree(array, parentId = null) {
			let tree = []
			for (let item of array) {
				if (item.parentId === parentId) {
					let children = this.buildTree(array, item.id)
					if (children.length) {
						item.children = children
					}
					tree.push(item)
				}
			}
			return tree
		},
    loadNode(node, resolve) { //懒加载的方法
      if (node.level === 0) { //如果是第一级，调取接口resolve出对应数据的一级数据
				this.loading = true;
				$http({
					url: this.url,
					method: "get"
				}).then(res => {
					this.loading = false;
			    this.treeData = res;
					console.log("树结构",this.treeData);
					let data = res.filter(item=>{
						return !item.F_pcode
					})
          //通过map重组数据结构
					data.map((item, index) => {
						return {
							label: item.F_name,
							operatorID: item.F_code
						};
					});
					resolve(data);
				});

      }
      if (node.level >=1) { //点击一级，触发调用第二级数据
				console.log("//点击一级",node,node.level);
				let children = this.treeData.filter(item=>{
					return item.F_pcode == node.data.F_code
				})
				if(children.length==0){
					resolve([]);
				}else{
					resolve(children);
				}
      }
    },

		handleNodeClick(data) {
			console.log(data);
			this.currentNode = data;
		},
		cancel() {
			this.visible = false;
      this.$emit("cancel");
      // if (!this.highlightCurrentRow) {
      //   this.$refs.proTable.toggleSelection(this.$refs.proTable.checkboxData);
      // }
    },
		onSubmit(){
			this.$emit('change',this.currentNode)
			this.visible = false;
		},



	}
}
</script>
<style lang="scss" scoped>

.proSelectTableDialog {
  z-index: 9999 !important;
}
.ProTreeSelect {
  width: 100%;
  position: relative;

  .space {
    width: 100%;
    height: 32px;
    left: 0;
    top: 0;
    z-index: 1000;
    cursor: pointer;
    position: absolute;
  }

  .disable {
    pointer-events: none;
    background-color: rgba(245, 247, 250, 0.5);
    cursor: default;
  }

  .formBox {
    display: flex;

    .funBtn {
      min-width: 180px;
      text-align: center;
      user-select: none;

      .el-button--mini {
        padding: 7px 10px;
      }

      flex: 1;

      .isShow {
        margin-left: 8px;
        color: #1890ff;
        font-size: 16px;
        cursor: pointer;

        > span {
          margin-right: 8px;
        }
      }
    }
  }

  .isShow {
    max-height: 220px;
  }

  .noShow {
    max-height: 40px;
  }

  .classForm {
    display: flex;
    width: 100%;
    flex-wrap: wrap;
    transition: max-height ease-out 0.6s;
    overflow: hidden;
    will-change: max-height;

    .el-form-item {
      max-width: 250px;
    }
  }
}

.el-dropdown-link {
  color: #1890ff;
  cursor: pointer;
  margin-left: 10px;
}

::v-deep .el-dialog__body {
  padding: 20px 20px;
}

.container {
  display: flex;
  max-height:600px;
	overflow-y:auto;
  .treeContainer {
    // min-width: 250px;
  }


}

</style>

