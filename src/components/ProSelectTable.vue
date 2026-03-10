<template>
  <el-dialog
    :title="title"
    :visible="visible"
    :width="width"
    @close="cancel"
    :modal="modal"
    :close-on-click-modal="false"
    :append-to-body="appendToBody"
    custom-class="proSelectTableDialog"
    :top="'6vh'"
  >
    <div class="container">
      <div class="treeContainer">
        <slot name="tree"></slot>
      </div>
      <div class="contentContainer" :class="ishasTree?'width2':''">
        <slot name="default"></slot>
        <ProTable
          :data-url="url"
          :queryForm="searchFormData"
          :query-single="searchFormProp"
          :response="response"
          ref="proTable"
          :height="height"
          :list="isNeedChecked?list:[]"
          :templateId="templateId"
          @handleSelectionChange="changeSelectData"
          @clickCurrentRow="changeSingleData"
          :material_codes="material_codes"
          :isQueryfaultOrder="isQueryfaultOrder"
        >
          <el-table-column
            type="selection"
            align="center"
            width="55"
            :reserve-selection="true"
            v-if="!highlightCurrentRow"
          ></el-table-column>
          <el-table-column
            align="center"
            type="index"
            label="序号"
            width="55"
          ></el-table-column>
          <el-table-column
            v-for="(item, index) of columns"
            :key="index"
            :label="item.label"
            :prop="item.prop"
            :width="item.width?item.width:'120'"
            show-overflow-tooltip
          >
            <template slot-scope="scope">
              <div v-if="item.isShowType">
                {{ showType(item.prop, scope.row[item.prop]) }}
              </div>
              <div v-else>{{ scope.row[item.prop] }}</div>
            </template>
          </el-table-column>
        </ProTable>
      </div>
    </div>
    <div slot="footer" class="dialog-footer" v-if="isNeedSaveButton">
      <el-button type="primary" @click="onSubmit" :loading="materialLoading">确 定</el-button>
      <el-button @click="cancel">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import ProTable from "./ProTable";

export default {
  name: "ProSelectTable",
  components: { ProTable },
  props: {
    visible: {
      type: Boolean,
      default: true
    },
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
    searchFormProp: {
      type: Object
    },
    //是否单选
    highlightCurrentRow: {
      type: Boolean,
      default: false
    },
    //是否是低代码模板接口，有templateId代表是低代码平台接口
    templateId: {
      type: String | undefined,
      default: undefined
    },
    //搜索数组参数
    searchFormData: {
      type: Array,
      default() {
        return [];
      }
    },
    // 多选的时候弹框提示
    warnMsg: {
      type: String,
      default: "请先勾选数据！"
    },
    width: {
      type: String,
      default: "90vw"
    },
    height: {
      type: String,
      default: "49vh"
    },
    appendToBody: {
      type: Boolean,
      default: true
    },
    list: {
      type: Array,
      default:()=>[]
    },
    // 单选知否需要保存按钮
    isNeedSaveButton: {
      type: Boolean,
      default: true
    },
    modal: {
      type: Boolean,
      default: true
    },
    response: {
      type: String,
      default: ""
    },
    // 是否需要反选
    isNeedChecked:{
      type: Boolean,
      default: false
    },
    ishasTree:{//是否有左侧树结构，右侧宽度有影响
        type: Boolean,
      default: false
    },
    material_codes:{//需要根据已传的参数 反显列表的数据
        type: Array,
        default:()=>[]
    },
    materialLoading:{
        type: Boolean,
      default: false
    },
    isQueryfaultOrder:{//是否是查询你故障工单接口
      type: Boolean,
      default: false
    },
		//请求类型
    type: {
      type: String,
      default: "post"
    },
  },
  data() {
    return {
      formLabelWidth: "86px",
      isShow: false,
      chooseData: []
    };
  },
  watch: {
    visible(val) {
      if (!val) {
        this.$refs.proTable.checkboxData = [];
      } else {
        // this.$nextTick(() => {
        //   document
        //     .querySelectorAll(".proSelectTableDialog")[0]
        //     .parentNode.classList.add("proSelectTableDialog");
        // });
      }
    }
  },
  methods: {
    showType(type, value) {
      const pubSysCode = this.$store.state.common.pubSysCode;
      const item = pubSysCode.filter((item) => {
        return item.type_code === type && item.value === value;
      });
      if (item.length > 0) {
        return item[0].name;
      } else {
        return "";
      }
    },
    changeSelectData(val) {
      console.log("此时选中数据", val, this.$refs.proTable.checkboxData);
      this.chooseData = val;
    },
    onSubmit() {
      if (this.highlightCurrentRow) {
        this.$emit("change", this.$refs.proTable.currentRow);
      } else {
        //let arr = this.$refs.proTable.checkboxData;
				let arr = this.chooseData || [];
        if (arr.length == 0) {
          this.$message.warning(this.warnMsg);
          return;
        }
        this.$emit("submit", arr);
        //this.$refs.proTable.toggleSelection(arr);
      }
			this.cancel();
    },
    cancel() {
      this.$emit("cancel");
    /*  if (!this.highlightCurrentRow) {
        this.$refs.proTable.toggleSelection(this.$refs.proTable.checkboxData);
      }*/
			// 清除选择状态
			if (this.$refs.proTable && !this.highlightCurrentRow) {
				this.$refs.proTable.checkboxData = [];
				this.chooseData = [];
			}
    },
    onSearch() {
      this.$nextTick(() => {
        this.$refs.proTable.getTable(true);
      });
    },
    changeSingleData(val) {
      this.$emit("singleChange", val);
    }
  }
};
</script>

<style scoped lang="scss">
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
  justify-content: space-around;
  overflow-y: hidden;

  .treeContainer {
    // min-width: 250px;
  }

  .contentContainer {
    padding-top: 10px;
    flex: 1;
    padding: 0 20px;
    width: 100%;
  }
  .width2{
    width: calc(100% - 303px)
  }
}
</style>
