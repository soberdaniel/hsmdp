<template>
  <div class="proTable">
    <div class="table-container">
      <el-table
        v-loading="listLoading"
        :data="sourceData"
        :stripe="true"
        :border="true"
        @selection-change="handleSelectionChange"
        @select="handleSelect"
        @select-all="handleSelectAll"
        :height="height"
        @current-change="handleCurrentRowChange"
        @sort-change="sortChange"
        @header-dragend="moveEven"
        highlight-current-row
        ref="multipleTable"
        :row-key="getRowKeys"
      >
        <slot></slot>
      </el-table>
    </div>
    <!--分页器-->
    <div class="pagination">
      <el-pagination
        v-if="showPage"
        background
        :page-size="tablePageSize"
        :page-sizes="
          dataUrl === '/magic/api/whhsmdp/equAccount/getTabPage'
            ? [10, 20, 50, 100, 500, 1000]
            : (pageSizes?pageSizes:[10, 20, 50, 100])
        "
        :current-page.sync="pageIndex"
        :total="sourceTotal"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script>
import $http from "@/request";
export default {
  name: "HlTable",
  props: {
    //请求地址
    dataUrl: {
      type: String,
      default: ""
    },
    //请求参数
    queryForm: {
      type: Array
    },
    querySingle: {
      type: Object
    },
    sorterProp: {
      type: Array,
      default: () => []
    },
    //请求类型
    type: {
      type: String,
      default: "post"
    },
    //table容器类名
    tableClass: {
      type: String,
      default: null
    },
    height: {
      type: String,
      default: "65vh"
    },
    //控制是固定高度还是maxHeight
    heightType: {
      type: Boolean,
      default: () => false
    },
    //是否是低代码模板接口
    templateId: {
      type: String | undefined,
      default: undefined
    },
    //表格默认选中值
    list: {
      type: Array,
      default: () => []
    },
    keepalive: {
      type: Boolean,
      default: () => false
    },
    statusTap: {
      type: String,
      default: ""
    },
    statusUrl: {
      type: String,
      default: ""
    },
    //响应的data数据
    response: {
      type: String,
      default: ""
    },
    pageSizes:{
        type: Array,
        default: () => [10, 20, 50, 100]
    },
    material_codes:{//需要根据已传的参数 反显列表的数据
        type: Array,
        default:()=>[]
    },
    //是否是查询你故障工单接口,一般用不到，只在替换件台账 查询故障工单号 用到
    isQueryfaultOrder:{
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      tablePageSize: 10,
      pageIndex: 1,
      sourceTotal: 0,
      sourceData: [],
      listLoading: false,
      checkboxData: [], // 多选选中的数据
      currentRow: {}, //单选选中数据
      sorter: [], //搜索
      showPage: true
    };
  },
  created() {
    if (this.list.length) {
      this.checkboxData = JSON.parse(JSON.stringify(this.list));
    }
    if (this.statusTap == 1 || this.statusTap == 2) {
      this.getPageList(1, 10, this.statusUrl);
    } else {
      //故障,隐患单列表单独处理
      if (
        this.dataUrl !== "/magic/api/whhsmdp/faultSubmit/getPageAuth" &&
        this.dataUrl !==
        "/magic/api/whhsmdp/securityManage/hiddenDanger/getPageAuth" &&
        this.dataUrl !== "/magic/api/whhsmdp/workOrder/getPageAuth"
      ) {
        this.getTable();
      }else {
        if(this.isQueryfaultOrder){
          console.log(2222);
          this.getTable();
        }
      }
    }
  },
  activated() {
    if (this.list.length) {
      this.checkboxData = JSON.parse(JSON.stringify(this.list));
    } else {
      this.checkboxData = [];
    }
    if (!this.$route.query.keepAlive) {
      this.pageIndex = 1;
      this.getTable();
    }
    // 解决表格错乱问题
    console.log("解决表格错乱问题2");
    if (this.$refs.multipleTable && this.$refs.multipleTable.doLayout) {
      this.$refs.multipleTable.doLayout();
    }
  },
  watch: {
    "checkboxData.length"() {
      this.$emit("changeCheckData", this.checkboxData);
    },
    $route() {
      this.$nextTick(() => {
        // 解决表格错乱问题
        console.log("解决表格错乱问题-路由");
        if (this.$refs.multipleTable && this.$refs.multipleTable.doLayout) {
          this.$refs.multipleTable.doLayout();
        }
      });
    }
  },
  methods: {
    getRowKeys(row) {
      return row.id;
    },
    // 每页 ${val} 条
    handleSizeChange(val) {
      this.tablePageSize = val;
      if (this.statusTap == 1 || this.statusTap == 2) {
        this.pageIndex = 1;
        this.getPageList(1, this.tablePageSize, this.statusUrl);
      } else {
        this.getTable();
      }
    },
    // 当前页: ${val} 页
    handleCurrentChange(val) {
      this.pageIndex = val;
      if (this.statusTap == 1 || this.statusTap == 2) {
        this.getPageList(val, this.tablePageSize, this.statusUrl);
      } else {
        this.getTable();
      }
    },
    /** 当用户手动勾选数据行的 Checkbox 时触发的事件
     * row是当前选中的行，val是选中的行，可能有多行
     * */
    handleSelect(val, row) {
      if (val && val.find((item) => item && item.id === row.id)) {
        this.addRows([row]);
      } else {
        this.deleteRows([row]);
      }
    },
    /* 当用户手动勾选全选 Checkbox 时触发的事件	*/
    handleSelectAll(val) {
      // this.checkboxData = val;
      //判断是选中还是取消
      if (val.length > 0) {
        this.addRows(this.sourceData);
      } else {
        this.deleteRows(this.sourceData);
      }
    },
    //添加选中
    addRows(rows) {
      rows.forEach((row) => {
        //过滤，当selectedItems有此条数据时，则直接返回，不执行添加

        if (row.id) {
          if (this.checkboxData.find((item) => item.id === row.id)) {
            return;
          }
          this.checkboxData.push(row);
        } else {
          if (this.checkboxData.find((item) => item.ID_ === row.ID_)) {
            return;
          }
          this.checkboxData.push(row);
        }
      });
      console.log(this.checkboxData, "增加");
    },
    //取消选中
    deleteRows(rows) {
      //当selectedItems为空数组时，不执行删除
      if (this.checkboxData.length === 0) {
        return;
      }
      rows.forEach((row) => {
        this.checkboxData = this.checkboxData.filter(
          (item) => item.id !== row.id
        );
      });
      console.log(this.checkboxData, "减少");
    },

    /* 当选择项发生变化时会触发该事件 */
    handleSelectionChange(val) {
      this.$emit("handleSelectionChange", val);
    },
    // 按钮方法
    buttonClick(click) {
      // 向调用者，“抛出”一个方法
      this.$emit(click, this.checkboxData);
    },
    // 获取表格数据 reload刷新表格页码为1
    getTable(reload, pageBean) {
      if (reload) {
        this.tablePageSize = 10;
        this.pageIndex = 1;
      }
      if (pageBean) {
        this.showPage = false;
        this.tablePageSize = pageBean.size;
        this.pageIndex = pageBean.page;
      }
      let param = {
        pageBean: {
          page: this.pageIndex || 1,
          size: this.tablePageSize || 10
        },
        sorter: [...this.sorterProp],
        // querys: []
      };
      //查询参数(对象形式)
      if (this.querySingle) {
        for (const paramKey in this.querySingle) {
          if (Array.isArray(this.querySingle[paramKey])) {
            this.querySingle[paramKey].length > 0 &&
            (param[paramKey] = this.querySingle[paramKey].trim());
          } else if (typeof this.querySingle[paramKey] === "string") {
            param[paramKey] = this.querySingle[paramKey].trim();
          } else {
            param[paramKey] = this.querySingle[paramKey];
          }
        }
      }
      //查询参数（数组形式）

      if (this.queryForm && this.queryForm.length > 0) {
        this.queryForm.forEach((item) => {
          if (item.value) {
            param["querys"].push({
              group: item.group ? item.group : "main",
              relation:
                item.relation === "null"
                  ? ""
                  : item.relation
                    ? this.templateId
                      ? item.relation
                      : item.relation.toLowerCase()
                    : "and",
              property: item.key,
              value: item.value === "null" ? "" : item.value.trim(),
              operation: item.operation || "LIKE"
            });
          }
        });
        if (param["querys"].length === 1 && !this.templateId) {
          param["querys"][0].relation = "";
        }
      }
      //排序参数
      if (this.sorter.length > 0) {
        param["sorter"] = [...this.sorter];
      }
      this.listLoading = true;
      //低代码接口参数处理
      if (this.templateId) {
        param.pageBean = {
          page: param.pageBean.page,
          pageSize: param.pageBean.size
        };
        param = {
          queryFilter: param,
          //TODO 不确定templateId干嘛用的
          templateId: this.templateId
        };
      }

      if (this.type === "get") {
				$http({
					url: this.dataUrl,
					method: 'get',
					data:param
				}).then(res => {
					if (res) {
              if (res.row) {
                this.sourceData = res.rows || res.data;
                this.sourceTotal = res.total;
              } else {
                this.sourceData = res.data.list;
                this.sourceTotal = res.data.total;
              }
              this.$nextTick(() => {
                this.toggleSelection(this.checkboxData);
              });
            }
            this.listLoading = false;
            this.showPage = true;
				}).catch(() => {
            this.listLoading = false;
            this.showPage = true;
          });
      } else {
        // 针对工单列表多余一个参数改变
        if(param.progress==1){
            param.type = ''
        }
				$http({
					url: this.dataUrl,
					method: 'post',
					data:param
				}).then(res => {
					if (res) {
              if (res.rows) {
                //低代码平台返回参数列表是rows
                this.sourceData = res.rows || res.data;
                this.sourceTotal = res.total;
              } else {
                //位置列表添加id
                if (
                  this.dataUrl === "/magic/api/whhsmdp/position/getPageAuth"
                ) {
                  res.data.list.map((item) => {
                    item["id"] = item.ID_;
                    return item;
                  });
                }

                if (this.response) {
                  this.sourceData = res.data[this.response];
                  this.sourceTotal = res.data[this.response].length;
                } else {
                  //物料系统接口响应数据格式化
                  if (
                    this.dataUrl ===
                    "/magic/api/whhsmdp/material/queryPageInventory"
                  ) {
                    res.data.data = res.data.data.map((item) => {
                      item["id"] = item.inventory_id;
                      return item;
                    });
                    if(this.material_codes.length>0){
                        console.log("this.material_codes",this.material_codes);
                        res.data.data.forEach(item1=>{
                            this.material_codes.forEach(item2=>{
                                if(item1.material_code == item2.material_code){
                                    item1.material_category = item2.material_category
                                    item1.material_category_name = item2.material_category_name
                                    item1.material_rated_quantity = item2.material_rated_quantity
                                    item1.standard_quantity = item2.standard_quantity
                                }
                            })
                        })
                    }
                    this.sourceData = res.data.data;
                    this.sourceTotal = res.data.totalCount;
                  } else {

                    this.sourceData = res.data.list || res.data;
                    this.sourceTotal = res.data.total;
                    if(this.dataUrl == '/magic/api/whhsmdp/patrol/getPage'){
                        this.$refs.multipleTable.doLayout();
                        console.log("巡检计划重新刷新布局");
                    }
                  }
                }
              }
              this.$nextTick(() => {
                this.toggleSelection(this.checkboxData);
              });
            }
            this.listLoading = false;
            this.showPage = true;
            this.$emit('backAll',res)
				}).catch(() => {
            this.listLoading = false;
            this.showPage = true;
          });


      }
    },
    // 不使用参数的查询列表-分页
    getPageList(index, size, url) {
      let param = {
        pageBean: {
          page: index || 1,
          size: size || 10
        },
        sorter: [],
        querys: []
      };
				$http({
					url: this.dataUrl,
					method: 'post',
					data:param
				}).then(res => {
					if (res) {
            if (res.rows) {
              //低代码平台返回参数列表是rows
              this.sourceData = res.rows;
              this.sourceTotal = res.total;
            } else {
              this.sourceData = res.data.list;
              this.sourceTotal = res.data.total;
            }
          }
          this.listLoading = false;
          this.showPage = true;
				}).catch(() => {
            this.listLoading = false;
            this.showPage = true;
          });
    },
    handleCurrentRowChange(val) {
      this.currentRow = val;
      this.$emit("clickCurrentRow", val);
    },
    //多选设置选中状态
    toggleSelection(rows) {
      if (rows && this.$refs.multipleTable) {
        this.$refs.multipleTable.clearSelection();
        rows.forEach((row) => {
          if (this.sourceData.some((item) => row.id === item.id)) {
            console.log(this.sourceData, 111);
            this.$refs.multipleTable.toggleRowSelection(
              this.sourceData.find((item) => {
                return row.id === item.id;
              }),
              true
            );
          }
        });
      }
    },
    //排序
    sortChange({ column, prop, order }) {
      if (order) {
        this.sorter = [
          {
            property: prop,
            direction: order === "ascending" ? "asc" : "desc"
          }
        ];
      } else {
        this.sorter = [];
      }
      this.getTable();
    },
    //移动表头的时候触发
    moveEven(newWidth, oldWidth, column, event){
        console.log("移动表头触发",newWidth, oldWidth, column, event);
        this.$refs.multipleTable.doLayout();
        // if (this.$refs.multipleTable && this.$refs.multipleTable.doLayout) {
        //     this.$refs.multipleTable.doLayout();
        // }
    },
  }
};
</script>
<style scoped lang="scss">
.proTable {
  width: 100%;
  position: relative;
  height: calc(100% - 51px);

  .table-container {
    width: 100%;
    max-width: 90vw;
    overflow-y: auto;
  }

  .pagination {
    width: 100%;
    // margin-top: 20px;
    display: flex;
    // position: sticky;
    // position: absolute;
    bottom: 0px;
    padding: 20px 0;
    z-index: 1000;
    background-color: white;
    border-radius: 8px;
  }
}
</style>
