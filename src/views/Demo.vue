<template>
  <div>
    <el-row>
      <el-col :span="12"><div class="grid-content bg-purple">
        <el-card  class="box-card">
          <div slot="header" class="clearfix">
            <span><h2>表单数据123</h2></span>
          </div>
          <div class="item"  :style="{height:(body.offsetHeight-150)+'px',overflowY:'auto'}">
            <el-tag class="form_span">
              <table>
                <tr>
                  <td>{</td>
                  <td></td>
                </tr>
                <tr v-for="(value,key) in form" >
                  <td class="td_key"> <p>"{{key}}":</p> </td><td class="td_value" :style="{maxWidth:pw}">{{typeof value==='object'?JSON.stringify(value):(value||'""')}},</td>
                </tr>
                <tr>
                  <td>}}</td>
                  <td></td>
                </tr>
              </table>
            </el-tag>
          </div>
        </el-card>

      </div></el-col>
      <el-col :span="12">
        <el-card class="box-card">
          <div slot="header" class="clearfix">
            <span><h2>表单组件示例<el-link style="float: right; padding: 3px 0" href='https://element.eleme.cn/#/zh-CN/component/form' target="_blank" type="primary">更多示例</el-link></h2></span>
          </div>
          <div class="item">
            <el-form 	ref="form"
                      v-form
                      data-vv-scope="form"
                      label-width="80px">
              <el-divider content-position="center">基础组件</el-divider>
              <el-form-item  label-width="120px" label="活动名称">
                <el-input v-model="form.name"></el-input>
              </el-form-item>
              <el-form-item  label-width="120px" label="活动区域">
                <el-select v-model="form.region" placeholder="请选择活动区域">
                  <el-option label="区域一" value="shanghai"></el-option>
                  <el-option label="区域二" value="beijing"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item  label-width="120px" label="活动时间">
                <el-col :span="11">
                  <el-date-picker type="date" placeholder="选择日期" v-model="form.date1" style="width: 100%;"></el-date-picker>
                </el-col>
                <el-col class="line" :span="2">-</el-col>
                <el-col :span="11">
                  <el-time-picker placeholder="选择时间" v-model="form.date2" style="width: 100%;"></el-time-picker>
                </el-col>
              </el-form-item>
              <el-form-item  label-width="120px" label="即时配送">
                <el-switch v-model="form.delivery"></el-switch>
              </el-form-item>
              <el-form-item  label-width="120px" label="活动性质">
                <el-checkbox-group v-model="form.type">
                  <el-checkbox label="美食/餐厅线上活动" name="type"></el-checkbox>
                  <el-checkbox label="地推活动" name="type"></el-checkbox>
                  <el-checkbox label="线下主题活动" name="type"></el-checkbox>
                  <el-checkbox label="单纯品牌曝光" name="type"></el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item  label-width="120px" label="特殊资源">
                <el-radio-group v-model="form.resource">
                  <el-radio label="线上品牌商赞助"></el-radio>
                  <el-radio label="线下场地免费"></el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item  label-width="120px" label="活动形式">
                <el-input type="textarea" v-model="form.desc"></el-input>
              </el-form-item>
              <el-divider content-position="center">业务组件<span>（带<i class="el-icon-info el-icon--right"></i>标识组件可点击查看组件详情）</span></el-divider>
              <el-form-item  label-width="120px" :label="item.label" v-for="(item,index) in advancedComponentList">
                <template slot="label">
                      <label class="el-form-item__label" style="width: 120px;">
                        <el-link :underline="false" @click="showDocInfo(item)">
                          {{ item.label }}
                          <el-tooltip content="点击查看组件详情">
                          <i class="el-icon-info el-icon--right"></i>
                          </el-tooltip>
                        </el-link>
                      </label>
                </template>
                <component :is="'demo-'+item.type"></component>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="onSubmit">立即创建</el-button>
                <el-button>取消</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-card>

      </el-col>
      <el-drawer
          :title="doc.label+' - 组件详情'"
          :visible.sync="docShow"
          direction="ltr"
          :modal="false"
          size="50%"
          >
        <el-divider content-position="left">组件代码（
          <el-link :underline="false" @click="clickCcopy()" icon="el-icon-document-copy">
            点击复制
          </el-link>）
        </el-divider>
        <el-tag class="form_span">
          {{code}}
        </el-tag>
        <el-divider content-position="left">组件属性</el-divider>
        <el-table
            :data="doc.attributes"
            height="50%"
            border>
          <el-table-column
              prop="name"
              label="参数"
              width="180">
          </el-table-column>
          <el-table-column
              prop="desc"
              label="说明"
              width="180">
          </el-table-column>
          <el-table-column
              prop="type"
              label="类型">
          </el-table-column>
          <el-table-column
              prop="option"
              label="可选值">
          </el-table-column>
          <el-table-column
              prop="default"
              label="默认值">
          </el-table-column>
        </el-table>
      </el-drawer>
    </el-row>

  </div>
</template>

<script>
import Vue from 'vue/dist/vue.esm.js'
import HaloseeUiFvue from "halosee-ui-fvue";
//引入HaloseeUiFvue控件,两种引入方式，一种路径引入，一种是控件以文件名属性名引入(引入HaloseeUiFvue组件默认已全局注册，不需要手动引入，以下仅为需要手动引入的示例)
//路径引入
const HtUserSelector=HaloseeUiFvue.import('src/components/control/HtUserSelector');
//文件名属性名引入
const EipOrgSelector=HaloseeUiFvue.EipOrgSelector;


export default {
  name: "hello",
  components: { HtUserSelector,EipOrgSelector},
  data() {
    return {
      pw:'100%',
      body:{},
      form: {
        orgId: '',
        orgName: '',
        users: '',
        name: '',
        region: '',
        date1: '',
        date2: '',
        delivery: false,
        type: [],
        resource: '',
        desc: '',
        attachment: ''
      },
      docShow: false,
      code:'',
      doc: {
        title: '',
        code: '',
        attributes: [],
      },
      advancedComponentList:[
        {
          label:'用户选择框',
          model:'users',
          type:'ht-user-selector',
          code:`<ht-user-selector  v-model="form[config.model]" permission="w" />`,
          attributes: [
            {
              name: "value / v-model",
              desc: "绑定值",
              type: "—",
              option: "—",
              default: "—",
            }, {
              name: "placeholder",
              desc: "输入框占位文本",
              type: "string",
              option: "—",
              default: "—",
            }, {
              name: "permission",
              desc: "权限",
              type: "String",
              option: "w(编辑)/r(只读)",
              default: "w",
            }, {
              name: "single",
              desc: "是否单选",
              type: "Boolean",
              option: "true/false",
              default: "false",
            }
          ],
        },
        {
          label:'组织选择框',
          model:'orgName',
          type:'eip-org-selector',
          code:`<eip-org-selector
                    class="form_org_selector"
                    style="display: inline-block;"
                    placeholder="发起人组织"
                    :single="true"
                    v-model="form[config.model]"
                    :config="{ id: 'form.orgId' }"
                />`,
          attributes: [
            {
              name: "value / v-model",
              desc: "绑定值",
              type: "—",
              option: "—",
              default: "—",
            }, {
              name: "placeholder",
              desc: "输入框占位文本",
              type: "string",
              option: "—",
              default: "—",
            },
            {
              name: "permission",
              desc: "权限",
              type: "String",
              option: "w(编辑)/r(只读)",
              default: "w",
            },
            {
              name: "single",
              desc: "是否单选",
              type: "Boolean",
              option: "true/false",
              default: "false",
            },
            {
              name: "config",
              desc: "返回值绑定配置",
              type: "Object",
              option: "{ id: 'xxx', code: 'xxx' }",
              default: "—",
            }
          ],
        },
        {
          label:'附件',
          model:'attachment',
          type:'eip-attachment',
          code:`<eip-attachment
                    v-model="form[config.model]" :model-name="'form.'+config.model"
                                permission="w"
                                accept='doc,docx'
                                limit="5"
                                :allow-preview="true"
                                :allow-download="true"
                                :size="50"
                                :multiple="true"
                                :simplicity="true">
                  <span slot="labeldesc">附件</span>
                </eip-attachment>`,
          attributes: [
            {
              name: "value / v-model",
              desc: "绑定值",
              type: "—",
              option: "—",
              default: "—",
            },
            {
              name: "permission",
              desc: "权限",
              type: "String",
              option: "w(编辑)/r(只读)",
              default: "w",
            },
            {
              name: "multiple",
              desc: "是否多选",
              type: "Boolean",
              option: "true/false",
              default: "false",
            },
            {
              name: "accept",
              desc: "上传文件类型",
              type: "String",
              option: "doc,docx,xls,png...",
              default: "—",
            },
            {
              name: "limit",
              desc: "最多上传个数",
              type: "Number",
              option: "—",
              default: "—",
            },
            {
              name: "size",
              desc: "限制文件大小（M）",
              type: "Number",
              option: "—",
              default: "—",
            },
            {
              name: "allow-preview",
              desc: "是否允许预览",
              type: "Boolean",
              option: "true/false",
              default: "false",
            },
            {
              name: "allow-download",
              desc: "是否允许下载",
              type: "Boolean",
              option: "true/false",
              default: "false",
            },
            {
              name: "simplicity",
              desc: "附件上传后是否以简约方法显示",
              type: "Boolean",
              option: "true/false",
              default: "false",
            }
          ],
        }
      ]
    };
  },
  methods: {
    clickCcopy() {
      let _this = this;
      _this.$copyText(this.code).then(function () {
        _this.$message.success('已复制组件代码到粘贴面板');
      });
    },
    showDocInfo(item) {
      this.doc = item;
      this.docShow = true;
      this.code = this.doc.code.replaceAll("form\\[config.model\\]", "form." + item.model).replaceAll("'form\\.'\\+config.model", "'form." + item.model + "'");
    },
    onSubmit(){
      this.$message({
        showClose: true,
        message: '恭喜你，这是一条成功消息',
        type: 'success'
      });
    }
  },
  mounted(){
    this.body= {
      offsetWidth:document.body.offsetWidth,
      offsetHeight:document.body.offsetHeight,
    };
    this.pw=this.body.offsetWidth/2-200+'px';
  },
  created(){
    this.$store.dispatch('app/loadTenantSetting');
    let that=this;
    this.advancedComponentList.forEach(item=>{
      Vue.component("demo-" + item.type, {
        template: '<div>' + item.code + '</div>',
        components: { HtUserSelector,EipOrgSelector },
        props: {
          form: {
            type: Object,
            default: function (){
              return that.form;
            }
          },
          config: {
            type: Object,
            default: function (){
              return item;
            }
          }
        },
        data: function () {
          return {};
        }
      });
    })
  }
};
</script>
<style>
.el-tooltip__popper {
  width: auto;
}
</style>
<style lang="scss" scoped>
.form_span {
  word-break: normal;
  width: auto;
  display: block;
  white-space: pre-wrap;
  word-wrap: break-word;
  height: auto;
}
h2{
  font-size: 24px;
}
.el-form-item__label{
  ::v-deep .el-link--inner{
    font-size: 14px;
  }
}
.td_key{
  text-align: right;
  vertical-align: text-top;
  color: #e6a23c;
  max-width: 300px;
  p{
    margin: 0px;
  }
}
.td_value{
  vertical-align: text-top;
  p{
    margin: 0px;
    overflow: hidden;
    display: block;
    white-space: nowrap;
  }
}
::v-deep .el-drawer__body{
  padding: 0px 20px;
  th{
    background-color: #ecf5ff;
  }
}
.el-divider{
  span{
    color: #909399
  }
}

</style>
